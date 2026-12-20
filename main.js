// Main program ==========

const calculator = new Calculator();

document.getElementById("submitButton").addEventListener("click", () => {
	const result = calculator.evaluateExpression(document.getElementById("lineInput").value);
	console.log(result);
	document.getElementById("output").textContent =  result.format();
});