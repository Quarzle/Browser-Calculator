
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

		return { type: "NUMBER", value }
	}
}


class AST {

}


class Parser {

}


// Main program ==========

document.getElementById("submitButton").addEventListener("click", () => {
	// console.log(lineInput.value);
	const lexer = new Lexer(lineInput.value);
	let token = { type: "Start" };
	let tokens = [];
	while (token.type !== "EOF") {
		token = lexer.nextToken();
		tokens.push(token);
	}
	console.log(tokens);
	
});