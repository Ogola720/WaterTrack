# 🚰 Bottled Water Management System

A comprehensive web-based inventory and sales management system for bottled water businesses. Track sales, manage stock levels, generate reports, and export data with an intuitive interface.

## ✨ Features

### 📊 Sales Management
- Record sales transactions for different bottle sizes (300ml, 500ml, 1L, 5L, 10L, 19L)
- Real-time stock validation to prevent overselling
- Undo functionality for the last recorded sale
- Recent sales history with timestamps

### 📦 Inventory Control
- Live stock level monitoring with visual indicators
- Low stock alerts (threshold: 10 units)
- Easy stock replenishment through modal interface
- Color-coded stock status (normal/low stock)

### 📈 Analytics & Reporting
- Interactive charts with multiple visualization types:
  - Bar charts for sales by bottle size
  - Line charts for sales trends over time
  - Pie charts for sales distribution
- Flexible time range filtering (daily, weekly, monthly, yearly)
- Comprehensive sales summary reports

### 💾 Data Export
- Export sales data in multiple formats:
  - **Excel (.xlsx)** - Structured spreadsheet format
  - **CSV** - Comma-separated values for data analysis
  - **PDF** - Professional reports with summaries and transaction details

### 🔄 Data Persistence
- Automatic local storage of all sales and stock data
- Auto-save functionality every 30 seconds
- Data persists between browser sessions

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required - runs entirely in the browser

### Installation
1. Clone or download the project files
2. Open `index.html` in your web browser
3. Start managing your bottled water inventory!

### File Structure
```
bottled-water-management/
├── index.html          # Main application interface
├── script.js           # Core application logic
├── styles.css          # Styling and responsive design
└── README.md          # This documentation
```

## 🎯 How to Use

### Recording a Sale
1. Select the bottle size from the dropdown
2. Enter the quantity sold
3. Click "Record Sale"
4. The system automatically updates stock levels and displays confirmation

### Managing Stock
1. Click "➕ Add Stock" button
2. Select bottle size and quantity to add
3. Confirm to update inventory levels

### Viewing Analytics
1. Use the chart type selector (Bar/Line/Pie)
2. Choose time range (Today/This Week/This Month/This Year)
3. Charts update automatically based on your selections

### Generating Reports
1. Click "📈 Reports" to view sales summary
2. See breakdown by time periods and current stock status
3. Identify trends and low stock items

### Exporting Data
1. Click "📊 Export Data"
2. Choose your preferred format (Excel/CSV/PDF)
3. File downloads automatically to your device

## 🛠️ Technical Details

### Technologies Used
- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with flexbox/grid layouts
- **Vanilla JavaScript** - Core functionality and DOM manipulation
- **Chart.js** - Interactive data visualizations
- **SheetJS (xlsx)** - Excel file generation
- **jsPDF** - PDF report generation

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Data Storage
- Uses browser's localStorage for data persistence
- No external database required
- Data remains private and local to the device

## 📱 Responsive Design

The application is fully responsive and works seamlessly across:
- Desktop computers
- Tablets
- Mobile phones

## 🔧 Customization

### Adding New Bottle Sizes
1. Update the bottle size options in `index.html` (lines with `<option>` tags)
2. Add corresponding entries to the initial `stockData` object in `script.js`

### Modifying Low Stock Threshold
Change the `LOW_STOCK_THRESHOLD` constant in `script.js` (currently set to 10)

### Styling Customization
Modify `styles.css` to change colors, fonts, or layout. The CSS uses CSS custom properties for easy theme customization.

## 🚨 Important Notes

- **Data Privacy**: All data is stored locally in your browser
- **Backup**: Export your data regularly as browser data can be cleared
- **Stock Validation**: The system prevents negative stock levels
- **Auto-Save**: Data is automatically saved every 30 seconds

## 🐛 Troubleshooting

### Common Issues
- **Charts not displaying**: Ensure internet connection for Chart.js CDN
- **Export not working**: Check if browser allows file downloads
- **Data lost**: Browser storage may have been cleared - export data regularly

### Browser Storage Limits
- Most browsers allow 5-10MB of localStorage
- For large datasets, consider regular data exports

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements:
- Bug fixes
- New features
- UI/UX enhancements
- Documentation improvements

## 📞 Support

For questions or issues:
1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Ensure all CDN resources are loading properly

---

**Happy inventory management!** 🚰📊