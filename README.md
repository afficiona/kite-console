# Mock Console - P&L Reports

A mock trading P&L (Profit & Loss) report dashboard similar to Zerodha Console.

## Features

- 📊 **P&L Summary** - View realized/unrealized profits and losses
- 📅 **Interactive Heatmap** - Calendar view of daily P&L
- 📋 **Detailed Table** - Trade-wise breakdown with filtering
- 📥 **Excel Export** - Download filtered data as Excel
- 🔍 **Advanced Filters** - Filter by date range, segment, and symbol

## Live Demo

Visit the live site: [Your GitHub Pages URL will be here]

## Local Development

1. Clone the repository
2. Start a local server:
   ```bash
   python3 -m http.server 8000
   ```
3. Open `http://localhost:8000/pnl.html`

## Tech Stack

- HTML5, CSS3, JavaScript
- Vue.js 2.6.14 (for date picker)
- SheetJS (for Excel export)
- ApexCharts (for visualizations)

## Database

The project uses a JSON-based database (`api-data/database.json`) containing mock trading data.

## License

MIT License
