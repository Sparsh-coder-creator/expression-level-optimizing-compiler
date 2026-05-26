async function optimizeCode() {

    const input = document.getElementById('input').value;

    const response = await fetch('/optimize', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ input })
    });

    const data = await response.json();

    document.getElementById('output').textContent = data.output;
}
