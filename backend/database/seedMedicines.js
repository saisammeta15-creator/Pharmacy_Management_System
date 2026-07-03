const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const medicinesData = [
  { name: 'Amoxicillin', category: 'Antibiotic', price: 12.99, quantity: 150, supplier: 'Pfizer' },
  { name: 'Ibuprofen', category: 'Painkiller', price: 8.50, quantity: 300, supplier: 'Johnson & Johnson' },
  { name: 'Atorvastatin', category: 'Cholesterol', price: 25.00, quantity: 120, supplier: 'Novartis' },
  { name: 'Metformin', category: 'Antidiabetic', price: 15.75, quantity: 200, supplier: 'GlaxoSmithKline' },
  { name: 'Omeprazole', category: 'Antacid', price: 18.20, quantity: 180, supplier: 'AstraZeneca' },
  { name: 'Lisinopril', category: 'Blood Pressure', price: 11.50, quantity: 250, supplier: 'Pfizer' },
  { name: 'Albuterol', category: 'Asthma', price: 35.00, quantity: 90, supplier: 'GlaxoSmithKline' },
  { name: 'Gabapentin', category: 'Anticonvulsant', price: 22.40, quantity: 140, supplier: 'Pfizer' },
  { name: 'Sertraline', category: 'Antidepressant', price: 28.00, quantity: 110, supplier: 'Pfizer' },
  { name: 'Losartan', category: 'Blood Pressure', price: 14.80, quantity: 220, supplier: 'Merck' },
  { name: 'Amlodipine', category: 'Blood Pressure', price: 10.99, quantity: 260, supplier: 'Pfizer' },
  { name: 'Acetaminophen', category: 'Painkiller', price: 6.99, quantity: 400, supplier: 'Johnson & Johnson' },
  { name: 'Hydrochlorothiazide', category: 'Diuretic', price: 9.50, quantity: 180, supplier: 'Novartis' },
  { name: 'Pantoprazole', category: 'Antacid', price: 21.00, quantity: 150, supplier: 'AstraZeneca' },
  { name: 'Escitalopram', category: 'Antidepressant', price: 30.50, quantity: 130, supplier: 'Forest Labs' },
  { name: 'Rosuvastatin', category: 'Cholesterol', price: 45.00, quantity: 100, supplier: 'AstraZeneca' },
  { name: 'Meloxicam', category: 'Anti-inflammatory', price: 16.75, quantity: 170, supplier: 'Boehringer Ingelheim' },
  { name: 'Clopidogrel', category: 'Blood Thinner', price: 24.50, quantity: 160, supplier: 'Sanofi' },
  { name: 'Prednisone', category: 'Corticosteroid', price: 8.90, quantity: 210, supplier: 'Pfizer' },
  { name: 'Azithromycin', category: 'Antibiotic', price: 26.00, quantity: 140, supplier: 'Pfizer' },
  { name: 'Montelukast', category: 'Asthma/Allergy', price: 32.00, quantity: 120, supplier: 'Merck' },
  { name: 'Citalopram', category: 'Antidepressant', price: 27.80, quantity: 150, supplier: 'Forest Labs' },
  { name: 'Aspirin', category: 'Painkiller', price: 5.50, quantity: 500, supplier: 'Bayer' },
  { name: 'Fluoxetine', category: 'Antidepressant', price: 19.99, quantity: 140, supplier: 'Eli Lilly' },
  { name: 'Simvastatin', category: 'Cholesterol', price: 12.50, quantity: 200, supplier: 'Merck' },
  { name: 'Levothyroxine', category: 'Thyroid', price: 15.00, quantity: 300, supplier: 'AbbVie' },
  { name: 'Ciprofloxacin', category: 'Antibiotic', price: 22.00, quantity: 110, supplier: 'Bayer' },
  { name: 'Doxycycline', category: 'Antibiotic', price: 18.50, quantity: 160, supplier: 'Pfizer' },
  { name: 'Trazodone', category: 'Antidepressant', price: 25.00, quantity: 130, supplier: 'Angelini' },
  { name: 'Lorazepam', category: 'Anti-anxiety', price: 35.00, quantity: 90, supplier: 'Pfizer' },
  { name: 'Carvedilol', category: 'Blood Pressure', price: 17.20, quantity: 150, supplier: 'GlaxoSmithKline' },
  { name: 'Fluticasone', category: 'Allergy', price: 29.99, quantity: 200, supplier: 'GlaxoSmithKline' },
  { name: 'Tramadol', category: 'Painkiller', price: 14.50, quantity: 180, supplier: 'Johnson & Johnson' },
  { name: 'Clonazepam', category: 'Anti-anxiety', price: 31.00, quantity: 120, supplier: 'Roche' },
  { name: 'Duloxetine', category: 'Antidepressant', price: 42.00, quantity: 100, supplier: 'Eli Lilly' },
  { name: 'Warfarin', category: 'Blood Thinner', price: 11.20, quantity: 190, supplier: 'Bristol-Myers Squibb' },
  { name: 'Cetirizine', category: 'Allergy', price: 9.99, quantity: 250, supplier: 'Johnson & Johnson' },
  { name: 'Venlafaxine', category: 'Antidepressant', price: 38.50, quantity: 110, supplier: 'Pfizer' },
  { name: 'Loratadine', category: 'Allergy', price: 8.50, quantity: 280, supplier: 'Bayer' },
  { name: 'Diclofenac', category: 'Anti-inflammatory', price: 21.50, quantity: 140, supplier: 'Novartis' },
  { name: 'Cyclobenzaprine', category: 'Muscle Relaxant', price: 13.80, quantity: 170, supplier: 'McNeil' },
  { name: 'Methylprednisolone', category: 'Corticosteroid', price: 18.00, quantity: 160, supplier: 'Pfizer' },
  { name: 'Folic Acid', category: 'Vitamin', price: 5.00, quantity: 400, supplier: 'Nature Made' },
  { name: 'Vitamin D3', category: 'Vitamin', price: 8.00, quantity: 350, supplier: 'Nature Made' },
  { name: 'Tamsulosin', category: 'Prostate', price: 45.00, quantity: 100, supplier: 'Astellas' },
  { name: 'Allopurinol', category: 'Gout', price: 16.50, quantity: 150, supplier: 'GlaxoSmithKline' },
  { name: 'Naproxen', category: 'Painkiller', price: 12.00, quantity: 220, supplier: 'Bayer' },
  { name: 'Ondansetron', category: 'Antiemetic', price: 28.50, quantity: 120, supplier: 'GlaxoSmithKline' },
  { name: 'Spironolactone', category: 'Diuretic', price: 19.00, quantity: 130, supplier: 'Pfizer' },
  { name: 'Guanfacine', category: 'ADHD', price: 33.00, quantity: 90, supplier: 'Shire' }
];

async function seedData() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'pharmacy_db'
    });

    console.log('Connected to database. Seeding medicines...');

    // Extract unique suppliers
    const uniqueSuppliers = [...new Set(medicinesData.map(m => m.supplier))];
    const supplierMap = {}; // Maps supplier name to ID

    // Insert suppliers and get their IDs
    for (const supplierName of uniqueSuppliers) {
      // Check if supplier already exists
      const [existing] = await connection.query('SELECT id FROM suppliers WHERE name = ?', [supplierName]);
      if (existing.length > 0) {
        supplierMap[supplierName] = existing[0].id;
      } else {
        const [result] = await connection.query(
          'INSERT INTO suppliers (name, contact_phone, email, address) VALUES (?, ?, ?, ?)',
          [supplierName, '1-800-555-0199', `contact@${supplierName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, '100 Pharma Way, Corporate City']
        );
        supplierMap[supplierName] = result.insertId;
      }
    }
    
    console.log(`Ensured ${uniqueSuppliers.length} suppliers are in the database.`);

    // Prepare date calculation (random expiry between 1 to 3 years from now)
    const today = new Date();
    
    let count = 0;
    // Insert medicines
    for (const medicine of medicinesData) {
      const supplierId = supplierMap[medicine.supplier];
      const expiryDays = Math.floor(Math.random() * (1095 - 365 + 1)) + 365; // 1 to 3 years
      const expiryDate = new Date(today.getTime() + expiryDays * 24 * 60 * 60 * 1000);
      const formattedDate = expiryDate.toISOString().split('T')[0];

      // Check if medicine exists to avoid duplicates
      const [existing] = await connection.query('SELECT id FROM medicines WHERE name = ?', [medicine.name]);
      if (existing.length === 0) {
        await connection.query(
          'INSERT INTO medicines (name, category, price, quantity, expiry_date, supplier_id) VALUES (?, ?, ?, ?, ?, ?)',
          [medicine.name, medicine.category, medicine.price, medicine.quantity, formattedDate, supplierId]
        );
        count++;
      }
    }

    console.log(`Successfully added ${count} new real-world medicines to the database!`);

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    if (connection) await connection.end();
  }
}

seedData();
