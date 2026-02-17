// Bill Generator - Handles bill creation and PDF generation
class BillGenerator {
    constructor() {
        this.businessName = 'Saatvik Caterers';
        this.businessInfo = {
            phone: '+91 98765 43210',
            email: 'orders@saatvikcaterers.com',
            address: 'Pune, Maharashtra'
        };
    }

    // Generate HTML bill
    generateBillHTML(orderItems, customerName = '', date = new Date()) {
        const dateStr = this.formatDate(date);
        const timeStr = this.formatTime(date);
        const grandTotal = this.calculateGrandTotal(orderItems);

        const billHTML = `
            <div class="bill-header">
                <img src="logo.svg" alt="Logo" class="bill-logo">
                <h1>${this.businessName}</h1>
                <p>Professional Catering Services</p>
            </div>

            <div class="bill-info">
                <div>
                    <strong>Date:</strong>
                    <span>${dateStr}</span>
                </div>
                <div>
                    <strong>Time:</strong>
                    <span>${timeStr}</span>
                </div>
                ${customerName ? `
                <div>
                    <strong>Customer:</strong>
                    <span>${customerName}</span>
                </div>
                ` : ''}
            </div>

            <table class="bill-table order-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Price/Plate</th>
                        <th>Quantity</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${orderItems.map(item => `
                        <tr>
                            <td>${item.menuItem.name}</td>
                            <td>₹${item.menuItem.pricePerPlate.toFixed(2)}</td>
                            <td>${item.quantity}</td>
                            <td>₹${item.total.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr class="total-row">
                        <td colspan="3"><strong>Grand Total</strong></td>
                        <td><strong>₹${grandTotal.toFixed(2)}</strong></td>
                    </tr>
                </tfoot>
            </table>

            <div class="bill-footer">
                <p><strong>Contact Us:</strong> ${this.businessInfo.phone} | ${this.businessInfo.email}</p>
                <p>${this.businessInfo.address}</p>
                <p style="margin-top: 20px; font-style: italic;">Thank you for your business!</p>
            </div>
        `;

        return billHTML;
    }

    // Generate PDF using jsPDF
    async generatePDF(orderItems, customerName = '', date = new Date()) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        const dateStr = this.formatDate(date);
        const timeStr = this.formatTime(date);
        const grandTotal = this.calculateGrandTotal(orderItems);

        // Header
        doc.setFontSize(24);
        doc.setTextColor(255, 107, 53);
        doc.text(this.businessName, 105, 25, { align: 'center' });

        doc.setFontSize(11);
        doc.setTextColor(120, 120, 120);
        doc.text('Professional Catering Services', 105, 32, { align: 'center' });

        // Line separator
        doc.setDrawColor(255, 107, 53);
        doc.setLineWidth(1.5);
        doc.line(15, 40, 195, 40);

        // Bill info section
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        let yPos = 50;

        doc.setFont(undefined, 'bold');
        doc.text('Date:', 20, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(dateStr, 40, yPos);

        doc.setFont(undefined, 'bold');
        doc.text('Time:', 110, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(timeStr, 130, yPos);

        yPos += 7;

        if (customerName) {
            doc.setFont(undefined, 'bold');
            doc.text('Customer:', 20, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(customerName, 45, yPos);
            yPos += 12;
        } else {
            yPos += 8;
        }

        // Table setup
        yPos += 3;
        const tableX = 20;
        const tableWidth = 170;
        const rowHeight = 9;
        const headerHeight = 11;
        const tableStartY = yPos - 6;

        // Table header background
        doc.setFillColor(240, 240, 240);
        doc.rect(tableX, tableStartY, tableWidth, headerHeight, 'F');

        // Table header text
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(40, 40, 40);

        doc.text('Item', tableX + 3, yPos);
        doc.text('Price/Plate', tableX + 90, yPos, { align: 'right' });
        doc.text('Qty', tableX + 115, yPos, { align: 'center' });
        doc.text('Total', tableX + 167, yPos, { align: 'right' });

        // Draw header bottom border
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(tableX, tableStartY + headerHeight, tableX + tableWidth, tableStartY + headerHeight);

        // Table rows
        yPos += 9;
        let currentRowY = tableStartY + headerHeight;

        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);

        orderItems.forEach((item, index) => {
            if (yPos > 260) {
                doc.addPage();
                yPos = 20;
                currentRowY = yPos - 6;
            }

            // Alternating row background
            if (index % 2 === 0) {
                doc.setFillColor(250, 250, 250);
                doc.rect(tableX, currentRowY, tableWidth, rowHeight, 'F');
            }

            // Row content
            doc.text(item.menuItem.name, tableX + 3, yPos);
            doc.text(`Rs. ${item.menuItem.pricePerPlate.toFixed(2)}`, tableX + 90, yPos, { align: 'right' });
            doc.text(item.quantity.toString(), tableX + 115, yPos, { align: 'center' });
            doc.text(`Rs. ${item.total.toFixed(2)}`, tableX + 167, yPos, { align: 'right' });

            currentRowY += rowHeight;
            yPos += rowHeight;
        });

        // Complete table border
        doc.setDrawColor(180, 180, 180);
        doc.setLineWidth(0.8);
        doc.rect(tableX, tableStartY, tableWidth, currentRowY - tableStartY, 'D');

        // Total section
        yPos += 5;
        doc.setDrawColor(255, 107, 53);
        doc.setLineWidth(1.5);
        doc.line(20, yPos, 190, yPos);
        yPos += 10;

        doc.setFontSize(13);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(255, 107, 53);
        doc.text('Grand Total:', 20, yPos);
        doc.text(`Rs. ${grandTotal.toFixed(2)}`, 187, yPos, { align: 'right' });

        // Footer
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.setFont(undefined, 'normal');

        const footerY = 275;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(20, footerY - 5, 190, footerY - 5);

        doc.text(`Contact: ${this.businessInfo.phone} | ${this.businessInfo.email}`, 105, footerY, { align: 'center' });
        doc.text(this.businessInfo.address, 105, footerY + 5, { align: 'center' });

        doc.setFont(undefined, 'italic');
        doc.setFontSize(8);
        doc.text('Thank you for your business!', 105, footerY + 12, { align: 'center' });

        // Save PDF
        const fileName = `Bill_${dateStr.replace(/\//g, '-')}_${customerName || 'Customer'}.pdf`;
        doc.save(fileName);
    }

    // Calculate grand total
    calculateGrandTotal(orderItems) {
        return orderItems.reduce((sum, item) => sum + item.total, 0);
    }

    // Format date
    formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    // Format time
    formatTime(date) {
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        return `${hours}:${minutes} ${ampm}`;
    }
}
