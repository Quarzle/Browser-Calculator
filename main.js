// Main program ==========

const calculator = new Calculator();

document.getElementById("submitButton").addEventListener("click", () => {
	try {
		const result = calculator.evaluateExpression(document.getElementById("lineInput").value);
		console.log(result);
		document.getElementById("output").textContent =  result.format();
	} catch (error) {
		console.error(error);
		document.getElementById("output").textContent = "Error: " + error.message;
		return;
	}
});