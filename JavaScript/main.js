document.addEventListener("DOMContentLoaded", function() {
    
    createTable(ratingTableData, "list");
    
    const showMeanCheckbox = document.getElementById("showMean");
    const showMaxCheckbox = document.getElementById("showMax");
    const errorMsg = document.getElementById("graphError");
    
    showMeanCheckbox.addEventListener("change", function() {
        errorMsg.textContent = "";
    });
    
    showMaxCheckbox.addEventListener("change", function() {
        errorMsg.textContent = "";
    });
    
    document.getElementById("buildGraph").addEventListener("click", function() {
        errorMsg.textContent = "";

        const keyX = document.getElementById("axisX").value;
        const keyY = document.getElementById("axisY").value;
        const chartType = document.getElementById("chartType").value;
        const showMean = showMeanCheckbox.checked;
        const showMax = showMaxCheckbox.checked;
        
        if (typeof ratingTableData[0][keyY] !== "number") {
            errorMsg.textContent = `Поле "${keyY}" не является числовым`;
            return;
        }
        
        if (!showMean && !showMax) {
            errorMsg.textContent = "Ошибка надо выбрать 1 хотя бы";
            d3.select("#graph").selectAll("*").remove();
            return;
        }

        drawGraph(ratingTableData, {
            keyX: keyX,
            keyY: keyY,
            chartType: chartType,
            showMean: showMean,
            showMax: showMax
        });
    });
});