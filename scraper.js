import puppeteer from 'puppeteer';
import fs from 'fs';

// Helper function for delays
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function scrapeJollibeeMenu() {
  console.log('🚀 Starting Jollibee menu scraper...');

  const browser = await puppeteer.launch({
    headless: false, // Set to true for production
    defaultViewport: { width: 1920, height: 1080 }
  });

  try {
    const page = await browser.newPage();

    // Try Philippine menu sites that have prices
    const sitesToTry = [
      'https://jollybeemenu.ph/',
      'https://jollibeemenuprice.ph/',
      'https://jollibeemenuprice.com/'
    ];

    let menuData = [];
    let successfulSite = '';

    for (const site of sitesToTry) {
      try {
        console.log(`📱 Trying ${site}...`);

        await page.goto(site, {
          waitUntil: 'networkidle2',
          timeout: 60000
        });

        await delay(5000); // Wait longer for dynamic content

        console.log('🔍 Extracting menu data...');

        // Extract menu items with multiple strategies
        const siteData = await page.evaluate(() => {
          const items = [];

          // Strategy 1: Look for table rows with prices (common in menu sites)
          const tableRows = document.querySelectorAll('tr, tbody tr, [class*="row"]');
          tableRows.forEach(row => {
            const cells = row.querySelectorAll('td, th, [class*="col"], div');
            if (cells.length >= 2) {
              const textContent = Array.from(cells).map(c => c.innerText?.trim()).filter(t => t);

              // Look for price patterns (₱, PHP, numbers)
              const pricePattern = /₱\s*[\d,]+|PHP\s*[\d,]+|[\d,]+\s*pesos?/i;
              const priceText = textContent.find(t => pricePattern.test(t));
              const nameText = textContent.find(t => !pricePattern.test(t) && t.length > 2);

              if (nameText && priceText) {
                items.push({
                  category: 'Menu Item',
                  name: nameText,
                  price: priceText,
                  description: '',
                  image: ''
                });
              }
            }
          });

          // Strategy 2: Look for list items with prices
          const listItems = document.querySelectorAll('li, article, [class*="item"], [class*="product"]');
          listItems.forEach(item => {
            const text = item.innerText?.trim();
            if (text && text.includes('₱')) {
              const lines = text.split('\n').map(l => l.trim()).filter(l => l);
              if (lines.length >= 2) {
                const name = lines.find(l => !l.includes('₱'));
                const price = lines.find(l => l.includes('₱'));
                if (name && price) {
                  items.push({
                    category: 'Menu Item',
                    name: name,
                    price: price,
                    description: '',
                    image: ''
                  });
                }
              }
            }
          });

          // Strategy 3: Look for headings followed by prices
          const headings = document.querySelectorAll('h1, h2, h3, h4, h5, strong, b');
          headings.forEach(heading => {
            const name = heading.innerText?.trim();
            if (name && name.length > 3 && !name.includes('₱')) {
              let nextElement = heading.nextElementSibling;
              let priceFound = false;

              // Check next few siblings for price
              for (let i = 0; i < 3 && nextElement && !priceFound; i++) {
                const nextText = nextElement.innerText?.trim();
                if (nextText && nextText.includes('₱')) {
                  items.push({
                    category: 'Menu Item',
                    name: name,
                    price: nextText,
                    description: '',
                    image: ''
                  });
                  priceFound = true;
                }
                nextElement = nextElement.nextElementSibling;
              }
            }
          });

          // Remove duplicates
          const uniqueItems = [];
          const seen = new Set();
          items.forEach(item => {
            const key = `${item.name}-${item.price}`;
            if (!seen.has(key)) {
              seen.add(key);
              uniqueItems.push(item);
            }
          });

          return uniqueItems;
        });

        if (siteData.length > 5) { // Found substantial menu data
          menuData = siteData;
          successfulSite = site;
          console.log(`✅ Found ${menuData.length} items from ${site}`);
          break;
        }

      } catch (err) {
        console.log(`⚠️  Failed to scrape ${site}: ${err.message}`);
        continue;
      }
    }

    if (menuData.length === 0) {
      throw new Error('Could not extract menu data from any site');
    }

    console.log(`✅ Found ${menuData.length} menu items`);

    // Save as JSON
    const jsonOutput = {
      scrapedDate: new Date().toISOString(),
      source: successfulSite || 'Philippine Jollibee Menu Sites',
      itemCount: menuData.length,
      items: menuData
    };

    fs.writeFileSync('jollibee-menu.json', JSON.stringify(jsonOutput, null, 2));
    console.log('💾 Saved menu data to jollibee-menu.json');

    // Save as CSV
    if (menuData.length > 0) {
      const csvHeader = 'Category,Name,Price,Description\n';
      const csvRows = menuData.map(item =>
        `"${item.category}","${item.name}","${item.price}","${item.description}"`
      ).join('\n');

      fs.writeFileSync('jollibee-menu.csv', csvHeader + csvRows);
      console.log('💾 Saved menu data to jollibee-menu.csv');
    }

    // Take a screenshot for reference
    await page.screenshot({ path: 'jollibee-menu-screenshot.png', fullPage: true });
    console.log('📸 Saved screenshot to jollibee-menu-screenshot.png');

    return menuData;

  } catch (error) {
    console.error('❌ Error scraping menu:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

// Run the scraper
scrapeJollibeeMenu()
  .then(data => {
    console.log('\n✨ Scraping completed successfully!');
    console.log(`📊 Total items: ${data.length}`);
    console.log('\n📁 Files created:');
    console.log('  - jollibee-menu.json (JSON format)');
    console.log('  - jollibee-menu.csv (CSV format)');
    console.log('  - jollibee-menu-screenshot.png (Page screenshot)');
  })
  .catch(error => {
    console.error('Failed to scrape menu:', error);
    process.exit(1);
  });
