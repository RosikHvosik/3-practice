function createArrGraph(data, keyX, valueKey, aggType = "mean") {
    const groupObj = d3.group(data, d => d[keyX]);
    let arrGraph = [];

    for (let entry of groupObj) {
        const values = entry[1].map(d => d[valueKey]);
        let aggValue;

        if (aggType === "mean") {
            aggValue = d3.mean(values);
        } else if (aggType === "max") {
            aggValue = d3.max(values);
        } else if (aggType === "min") {
            aggValue = d3.min(values);
        }

        arrGraph.push({
            labelX: entry[0],
            value: aggValue
        });
    }

    if (keyX === "Год") {
        arrGraph.sort((a, b) => a.labelX - b.labelX);
    }

    return arrGraph;
}

function drawGraph(data, settings) {
    const { keyX, keyY, chartType, showMean, showMax } = settings;

    const svg = d3.select("#graph");
    svg.selectAll("*").remove();

    let datasets = [];

    if (showMean) {
        datasets.push({
            data: createArrGraph(data, keyX, keyY, "mean"),
            color: "steelblue",
            label: "Среднее",
            className: "mean",
            radius: 5,
            priority: 1
        });
    }

    if (showMax) {
        datasets.push({
            data: createArrGraph(data, keyX, keyY, "max"),
            color: "red",
            label: "Максимальное",
            className: "max",
            radius: 8,
            priority: 2
        });
    }

    if (datasets.length === 0) {
        return;
    }

    datasets.sort((a, b) => a.priority - b.priority);

    const barWidth = 60;
    const minWidth = 400;
    const maxWidth = 1400;

    const dataLength = datasets[0]?.data.length || 0;
    const calculatedWidth = Math.max(
        minWidth,
        Math.min(maxWidth, dataLength * barWidth + 120)
    );

    const width = calculatedWidth;
    const height = 400;

    svg.attr("width", width).attr("height", height);

    const attr_area = {
        width: width,
        height: height,
        marginX: 60,
        marginY: 50
    };

    let allValues = [];
    datasets.forEach(ds => {
        allValues = allValues.concat(ds.data.map(d => d.value));
    });

    const [min, max] = d3.extent(allValues);
    const range = max - min;
    const yMin = min - range * 0.1;
    const yMax = max + range * 0.1;

    const [scX, scY] = createAxis(svg, datasets[0].data, attr_area, keyX, keyY, yMin, yMax);

    const totalDatasets = datasets.length;
    const bandwidth = scX.bandwidth();
    const jitterStep = bandwidth / (totalDatasets + 1);
    datasets.forEach((ds, index) => {
        const xOffset = jitterStep * (index + 1) - bandwidth / 2;

        if (chartType === "dot") {
            createChart(svg, ds.data, scX, scY, attr_area, ds.color, ds.className, ds.radius, xOffset);
        } else if (chartType === "line") {
            createLineChart(svg, ds.data, scX, scY, attr_area, ds.color, ds.className, ds.radius, xOffset);
        } else if (chartType === "bar") {
            createHistogramDual(svg, ds.data, scX, scY, attr_area, ds.color, ds.className, index, totalDatasets);
        }
    });
}

function createAxis(svg, data, attr_area, keyX, keyY, yMin, yMax) {
    const scaleX = d3.scaleBand()
        .domain(data.map(d => d.labelX))
        .range([0, attr_area.width - 2 * attr_area.marginX])
        .padding(0.2);

    const scaleY = d3.scaleLinear()
        .domain([yMin, yMax])
        .range([attr_area.height - 2 * attr_area.marginY, 0]);

    const axisX = d3.axisBottom(scaleX);
    const axisY = d3.axisLeft(scaleY);

    const axisXGroup = svg.append("g")
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.height - attr_area.marginY})`)
        .call(axisX);

    axisXGroup.selectAll("text")
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-45)")
        .style("font-size", data.length > 15 ? "6px" : "9px");

    svg.append("g")
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .call(axisY);

    return [scaleX, scaleY];
}

function createChart(svg, data, scaleX, scaleY, attr_area, color, className, radius, xOffset = 0) {
    svg.selectAll(`.dot-${className}`)
        .data(data)
        .enter()
        .append("circle")
        .attr("class", `dot-${className}`)
        .attr("r", radius)
        .attr("cx", d => scaleX(d.labelX) + scaleX.bandwidth() / 2 + xOffset)
        .attr("cy", d => scaleY(d.value))
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .style("fill", color)
        .style("stroke", "white")
        .style("stroke-width", "1.5px")
        .style("paint-order", "stroke")
        .style("opacity", 1)
        .append("title")
        .text(d => `${d.labelX}: ${d.value.toFixed(2)}`);
}

function createLineChart(svg, data, scaleX, scaleY, attr_area, color, className, radius, xOffset = 0) {
    const line = d3.line()
        .x(d => scaleX(d.labelX) + scaleX.bandwidth() / 2 + xOffset)
        .y(d => scaleY(d.value));

    svg.append("path")
        .datum(data)
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", 2)
        .attr("d", line);

    createChart(svg, data, scaleX, scaleY, attr_area, color, className, radius, xOffset);
}

function createHistogramDual(svg, data, scaleX, scaleY, attr_area, color, className, index, totalDatasets) {
    const zeroY = scaleY.range()[0];
    const bandwidth = scaleX.bandwidth();
    const barWidth = bandwidth / totalDatasets;
    const offset = index * barWidth;

    svg.selectAll(`.bar-${className}`)
        .data(data)
        .enter()
        .append("rect")
        .attr("class", `bar-${className}`)
        .attr("x", d => scaleX(d.labelX) + offset)
        .attr("y", d => scaleY(d.value))
        .attr("width", barWidth)
        .attr("height", d => zeroY - scaleY(d.value))
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .style("fill", color)
        .style("stroke", "black")
        .style("stroke-width", "0.5px")
        .append("title")
        .text(d => `${d.labelX}: ${d.value.toFixed(2)}`);
}
