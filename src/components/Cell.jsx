




function Cell({value, onClick, isWinningCell, justDropped}) {
    let color = "white";

    if (value === 1) color = "red";
    if (value === 2) color = "yellow";

    return (
        <div
            className={`cell 
                ${isWinningCell ? "win" : ""}`}
             onClick={onClick}
        >
            <div
                className={`token ${justDropped ? "fall" : ""}`}
                style={{backgroundColor: color}}
            />

        </div>
    );
}

export default Cell;