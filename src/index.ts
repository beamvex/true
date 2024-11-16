type Method = 'EM' | 'ADD' | 'MPTO' | 'SHIN' | 'OR' | 'LOG';

interface TrueOddsResult {
    to: number[][];
    p: number[][];
    m: number[];
    c?: number[];
}

function trueOdds(o: number[][], method: Method): TrueOddsResult {
    const rows = o.length;
    const cols = o[0].length;
    
    // Calculate margin
    const m: number[] = o.map(row => row.reduce((acc, odds) => acc + 1 / odds, 0) - 1);
    const n = cols;

    let to: number[][] = [];
    let p: number[][] = [];
    let c: number[] = [];

    switch (method) {
        case 'EM': {
            to = o.map((row, i) => row.map(odds => odds * (m[i] + 1)));
            p = to.map(row => row.map(odds => 1 / odds));
            break;
        }
        case 'ADD': {
            p = o.map((row, i) => row.map(odds => 1 / odds - m[i] / n));
            to = p.map(row => row.map(prob => 1 / prob));
            break;
        }
        case 'MPTO': {
            to = o.map((row, i) => row.map(odds => (n * odds) / (n - m[i] * odds)));
            p = to.map(row => row.map(odds => 1 / odds));
            break;
        }
        case 'SHIN': {
            p = Array(rows).fill(0).map(() => Array(cols).fill(0));
            c = Array(rows).fill(1);
            const eps = 1e-6;
            const delta = 1e-6;

            for (let i = 0; i < rows; i++) {
                const x = o[i].map(odds => 1 / odds);
                let eqn = 1;
                while (Math.abs(eqn) > eps || p[i].reduce((a, b) => a + b, 0) > 1) {
                    p[i] = x.map(xi => (Math.sqrt(c[i] ** 2 + 4 * (1 - c[i]) * (xi ** 2) / (m[i] + 1)) - c[i]) / (2 * (1 - c[i])));
                    eqn = p[i].reduce((a, b) => a + b, 0) - 1;

                    const pd = x.map(xi => (Math.sqrt((c[i] + delta) ** 2 + 4 * (1 - (c[i] + delta)) * (xi ** 2) / (m[i] + 1)) - (c[i] + delta)) / (2 * (1 - (c[i] + delta))));
                    const eqnd = pd.reduce((a, b) => a + b, 0) - 1;

                    c[i] -= eqn / ((eqnd - eqn) / delta);
                }
            }
            to = p.map(row => row.map(prob => 1 / prob));
            break;
        }
        case 'OR': {
            p = Array(rows).fill(0).map(() => Array(cols).fill(0));
            c = Array(rows).fill(1);
            const eps = 1e-6;
            const delta = 1e-6;

            for (let i = 0; i < rows; i++) {
                const x = o[i].map(odds => 1 / odds);
                let eqn = 1;
                while (Math.abs(eqn) > eps || p[i].reduce((a, b) => a + b, 0) > 1) {
                    p[i] = x.map(xi => xi / (c[i] + xi - c[i] * xi));
                    eqn = p[i].reduce((a, b) => a + b, 0) - 1;

                    const pd = x.map(xi => xi / ((c[i] + delta) + xi - (c[i] + delta) * xi));
                    const eqnd = pd.reduce((a, b) => a + b, 0) - 1;

                    c[i] -= eqn / ((eqnd - eqn) / delta);
                }
            }
            to = p.map(row => row.map(prob => 1 / prob));
            break;
        }
        case 'LOG': {
            p = Array(rows).fill(0).map(() => Array(cols).fill(0));
            c = Array(rows).fill(1);
            const eps = 1e-6;
            const delta = 1e-6;

            for (let i = 0; i < rows; i++) {
                const x = o[i].map(odds => 1 / odds);
                let eqn = 1;
                while (Math.abs(eqn) > eps || p[i].reduce((a, b) => a + b, 0) > 1) {
                    p[i] = x.map(xi => Math.pow(xi, c[i]));
                    eqn = p[i].reduce((a, b) => a + b, 0) - 1;

                    const pd = x.map(xi => Math.pow(xi, c[i] + delta));
                    const eqnd = pd.reduce((a, b) => a + b, 0) - 1;

                    c[i] -= eqn / ((eqnd - eqn) / delta);
                }
            }
            to = p.map(row => row.map(prob => 1 / prob));
            break;
        }
        default:
            throw new Error("Select a valid method: EM, ADD, MPTO, SHIN, OR, LOG");
    }

    return { to, p, m, c };
}

// Example usage
const odds = [
    [2.5, 3.0, 4.0], // Example odds for one set of outcomes
    [1.8, 4.2, 5.0]
];

const result = trueOdds(odds, 'EM');
console.log(result);
