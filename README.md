# PDF Splitter App

A lightweight and modern web application for splitting PDF files, built with speed and simplicity in mind.

## Features

- **Upload PDF**: Easily upload any PDF file.
- **Custom Split**: Specify the number of pages per split.
- **Download Options**: Download split PDFs individually or as a ZIP file.
- **Client-Side Processing**: All processing happens in the browser for maximum privacy and speed.
- **Responsive Design**: Works on desktop and mobile.

## Tech Stack

- **Frontend**: HTML, CSS, TypeScript (Vanilla)
- **Engine**: [Vite](https://vitejs.dev/)
- **PDF Processing**: [pdf-lib](https://pdf-lib.js.org/)
- **ZIP creation**: [JSZip](https://stuk.github.io/jszip/)

## Setup

1. **Clone the repository:**

    ```bash
    git clone https://github.com/mustafahasanain/pdf-splitter.git
    cd pdf-splitter
    ```

2. **Install dependencies:**

    ```bash
    npm install
    # Install Node.js types (required for development scripts)
    npm install -D @types/node
    ```

3. **Run development server:**

    ```bash
    npm run dev
    ```

4. Open your browser at `http://localhost:5173`.

## Development Scripts

- `npm run dev`: Start the dev server.
- `npm run build`: Build for production.
- `npm run preview`: Preview the production build.
- `ts-node create-test-pdf.ts`: Generate a sample PDF for testing.

## License

MIT
