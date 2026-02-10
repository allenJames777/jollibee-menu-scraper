# Jollibee Menu Scraper

A web scraper to extract menu items and pricing information from the Jollibee website.

## Tech Stack

- **Node.js** - JavaScript runtime
- **Puppeteer** - Headless browser automation for scraping dynamic content
- **File System (fs)** - Data export to JSON and CSV formats

## Features

- Scrapes menu items from Jollibee website
- Extracts item names, prices, descriptions, and images
- Exports data in multiple formats (JSON and CSV)
- Takes full-page screenshot for reference
- Handles dynamic JavaScript content

## Installation

1. Install Node.js (if not already installed): https://nodejs.org/

2. Install dependencies:
```bash
npm install
```

## Usage

Run the scraper:
```bash
npm start
```

Or:
```bash
node scraper.js
```

## Output Files

After running, you'll get:
- `jollibee-menu.json` - Complete menu data in JSON format
- `jollibee-menu.csv` - Menu data in CSV format (easy to open in Excel)
- `jollibee-menu-screenshot.png` - Screenshot of the menu page

## Notes

- The Jollibee website loads prices dynamically based on location
- If prices aren't available, the scraper will note "Price varies by location"
- You may need to adjust the scraper to select a specific location first
- The scraper runs in non-headless mode by default so you can see what it's doing

## Customization

To run in headless mode (faster, no browser window), edit `scraper.js`:
```javascript
headless: true  // Change from false to true
```

## Troubleshooting

If the scraper doesn't find menu items:
1. Check if the website structure has changed
2. You may need to interact with location selectors first
3. Adjust the CSS selectors in the code to match current page structure
