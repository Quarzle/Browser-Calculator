
class Complex {
	constructor(real, imaginary) {
		this.real = real;
		this.imaginary = imaginary
	}

	add(number) {
		return new Complex(this.real + number.real, this.imaginary + number.imaginary)
	}

	format(complex_number) {
		let final_text = "";
		const real = (complex_number.real < 1e-12) ? 0 : complex_number.real;
		const imaginary = (complex_number.imaginary < 1e-12) ? 0 : complex_number.imaginary;

		if (imaginary == 0) {
			final_text = ""+real.toString();
		}

		if (real == 0) {
			if (imaginary == 1) {
				final_text = "i";
			}
			if (imaginary == -1) {
				final_text = "-i";
			}
		}

		if (imaginary < 0) {
			if (imaginary == -1) {
				final_text = real.toString()+" - i";
			} else {
				final_text = real.toString()+" - "+(-imaginary).toString()+"i";
			}
		} else if (imaginary == 1) {
			final_text = real.toString()+" + i";
		} else {
			final_text = real.toString()+" + "+imaginary.toString()+"i";
		}

		return final_text;
	}
}


class Calculator {
	constructor() {
		this.ans = 0
		this.vars = new Map()
	}
	
}


class Lexer {
	constructor(input) {
		this.input = input;
		this.index = 0;
	}

	peek() {
		return this.input[this.index] ?? null;
	}

	advance() {
		return this.input[this.index++] ?? null;
	}

	nextToken() {
		while (this.peek() != null && /\s/.test(this.peek())) {
			this.advance();
		}

		const char = this.peek();

		if (char === null) {
			return { type: "EOF" };
		}

		if (/[0-9.]/.test(char)) {
			return this.readNumber();
		}

		if (/[a-zA-Z_]/.test(char)) {
			return this.readText();
		}

		this.advance();

		const tokenTypes = {
			"+": "PLUS",
			"-": "MINUS",
			"*": "STAR",
			"/": "SLASH",
			"^": "UP_ARROW",
			"(": "LPAREN",
			")": "RPAREN",
		};

		return tokenTypes[char] ? { type: tokenTypes[char] } : { type: "INVALID", value: char };
	}

	readText() {
		let text = "";

		while (this.peek() !== null && /[a-zA-Z0-9_]/.test(this.peek())) {
			text += this.advance();
		}

		return { type: "TEXT", value: text}
	}

	readNumber() {
		let text = "";
		let decimalSeen = false;

		while (this.peek() !== null) {
			const char = this.peek();
			
			if (/[0-9]/.test(char)) {
				text += this.advance();
			} else if (char === "." && ! decimalSeen) {
				decimalSeen = true;
				text += this.advance();
			} else {
				break;
			}
		}

		const value = Number.parseFloat(text);

		if (Number.isNaN(value)) {
			return { type: "INVALID", value: text };
		}

		return { type: "NUMBER", value };
	}
}


class Parser {
	constructor(lexer) {
		this.lexer = lexer;
		this.currentToken = this.lexer.nextToken();
	}

	advance() {
		this.currentToken = this.lexer.nextToken();
	}

	precedence(token) {
		switch (token.type) {
			case "PLUS":
			case "MINUS":
				return 1;
			case "STAR":
			case "SLASH":
				return 2;
			case "UP_ARROW":
				return 4;
			default:
				return 0;
		}
	}

	parse() {
		const expression = this.parseExpression(0);

		if (this.currentToken.type !== "EOF") {
			throw new Error(`Unexpected token after expression: ${JSON.stringify(this.currentToken)}`);
		}

		return expression;
	}

	parseExpression(precedence = 0) {
		let left = this.parsePrefix();

		while (true) {
			// implicit multiplication (eg. 2x = 2*x)
			const implicitMultiply = ["NUMBER", "TEXT", "LPAREN"].includes(
				this.currentToken.type
			);

			const opPrecedence = implicitMultiply ? 3 : this.precedence(this.currentToken);
			
			if (opPrecedence <= precedence) {
				break;
			}

			let op;

			if (implicitMultiply) {
				op = "MUL";
			} else {
				op = {
					PLUS: "ADD",
					MINUS: "SUB",
					STAR: "MUL",
					SLASH: "DIV",
					UP_ARROW: "POW",
				}[this.currentToken.type];

				this.advance();
			}

			// Power is right associative
			const rightPrecedence = op === "POW" ? opPrecedence - 1 : opPrecedence;

			const right = this.parseExpression(rightPrecedence);

			left = {
				type: "BINARY",
				op,
				left,
				right,
			};
		}

		return left;
	}

	parsePrefix() {
		const token = this.currentToken;

		if (token.type === "NUMBER") {
			this.advance();
			return { type: "Number", value: token.value  };
		}

		if (token.type === "TEXT") {
			this.advance();
			const name = token.value.toLowerCase();

			const constants = {
				pi: new Complex(Math.PI, 0),
				e: new Complex(Math.E, 0),
				phi: new Complex((1 + Math.sqrt(5)) / 2, 0),
				i: new Complex(0, 1),
			};

			if (Object.hasOwn(constants, name)) {
				return { type: "Number", value: constants[name] };
			}
			
			if (name === "ans") {
				return { type: "Ans" };
			}

			const functions = new Set([
				"sqrt", "sin", "cos", "tan",
				"asin", "acos", "atan", "abs",
				"re", "im", "cis", "ln",
			]);

			if (functions.has(name)) {
				let argument;

				if (this.currentToken.type === "LPAREN") {
					this.advance();
					argument = this.parseExpression(0);

					if (this.currentToken.type !== "RPAREN") {
						throw new Error("Expected matching closing parenthesis ')'");
					}

					this.advance();
				} else {
					// functions without parenthesis include powers but not addition / multiplication
					// eg. sin x^2 = sin(x^2)
					argument = this.parseExpression(2);
				}

				return {
					type: "UNARY",
					op: name.toUpperCase(),
					value: argument,
				};
			}

			return { type: "Variable", name };
		}
		
		if (token.type === "LPAREN") {
			this.advance();
			const expression = this.parseExpression(0);

			if (this.currentToken.type !== "RPAREN") {
				throw new Error("Expected matching closing parenthesis ')'");
			}

			this.advance();
			return expression;
		}

		if (token.type === "MINUS") {
			this.advance();
			return {
				type: "UNARY",
				op: "NEG",
				value: this.parseExpression(3),
			};
		}

		if (token.type === "PLUS") {
			this.advance();
			return this.parseExpression(3);
		}

		if (token.type === "INVALID") {
			throw new Error(`Unrecognised character: '${token.value}'`);
		}		

		throw new Error(`Unexpected token: ${JSON.stringify(token)}`);
	}
}


function evaluate_expression(text, vars) {

}

// Main program ==========

document.getElementById("submitButton").addEventListener("click", () => {
	// console.log(lineInput.value);
	// const lexer = new Lexer(lineInput.value);
	// let token = { type: "Start" };
	// let tokens = [];
	// while (token.type !== "EOF") {
	// 	token = lexer.nextToken();
	// 	tokens.push(token);
	// }
	// console.log(tokens);
	
	const parser = new Parser(new Lexer(lineInput.value));
	const ast = parser.parse();

	console.log(JSON.stringify(ast, null, 2));


});