const createTable = (data, idTable) => {
    const table = document.getElementById(idTable);
    const headers = Object.keys(data[0]);

    const headerRow = createHeaderRow(headers);
    table.append(headerRow);

    const bodyRows = createBodyRows(data);
    table.append(bodyRows);
}

const createHeaderRow = (headers) => {
    const tr = document.createElement("tr");
    headers.forEach(header => {
        const th = document.createElement("th");
        th.innerHTML = header;
        tr.append(th)
    })
    return tr;
}

const createBodyRows = (data) => {
    const tbody = document.createElement('tbody');
    data.forEach(item => {
        const tr = document.createElement('tr');
        Object.values(item).forEach(value => {
            const td = document.createElement('td');
            td.innerHTML = value;
            tr.append(td);
        });
        tbody.append(tr);
    })
    return tbody
}

const clearTable = (idTable) => {
    const table = document.getElementById(idTable);
    table.innerHTML = '';
}