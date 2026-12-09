// First row is the header; the first cell of every other row labels it.
const SizeChart = ({ rows }) => {
    const [header, ...body] = rows;

    return (
        <div data-table>
            <table>
                <thead>
                    <tr>
                        {header.map((cell, index) => (
                            <th key={index} scope="col">
                                {cell}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {body.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                            {row.map((cell, index) => {
                                if (index === 0) {
                                    return (
                                        <th key={index} scope="row">
                                            {cell}
                                        </th>
                                    );
                                }

                                return <td key={index}>{cell}</td>;
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SizeChart;
