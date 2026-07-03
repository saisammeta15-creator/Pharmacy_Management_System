const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const suppliersList = [
  { name: 'HealthSource Pharma', contact: '1-800-111-2222', email: 'orders@healthsource.com', address: '100 Medical Blvd, NY' },
  { name: 'Global Med Distributors', contact: '1-800-333-4444', email: 'sales@globalmed.com', address: '500 Health Way, CA' },
  { name: 'PrimeCare Suppliers', contact: '1-800-555-6666', email: 'supply@primecare.com', address: '250 Wellness Ave, TX' },
  { name: 'MediLife Wholesale', contact: '1-800-777-8888', email: 'contact@medilife.com', address: '750 Clinic Road, FL' },
  { name: 'Apex Pharmaceuticals', contact: '1-800-999-0000', email: 'info@apexpharma.com', address: '1000 Pharma St, IL' },
  { name: 'CureAll Distributors', contact: '1-800-123-4567', email: 'orders@cureall.com', address: '300 Healing Ln, WA' },
  { name: 'BioGen Supplies', contact: '1-800-987-6543', email: 'sales@biogen.com', address: '400 Science Pkwy, MA' },
  { name: 'National Drug Co.', contact: '1-800-456-7890', email: 'support@nationaldrug.com', address: '800 Remedy Dr, OH' },
];

const customersList = [
  { name: 'John Doe', phone: '555-0101', email: 'john.doe@example.com', address: '12 Maple St, Springfield' },
  { name: 'Jane Smith', phone: '555-0102', email: 'jane.smith@example.com', address: '34 Oak Ave, Riverside' },
  { name: 'Robert Johnson', phone: '555-0103', email: 'robert.j@example.com', address: '56 Pine Rd, Lakeshore' },
  { name: 'Emily Davis', phone: '555-0104', email: 'emily.davis@example.com', address: '78 Cedar Ln, Hilltop' },
  { name: 'Michael Wilson', phone: '555-0105', email: 'm.wilson@example.com', address: '90 Birch Blvd, Downtown' },
  { name: 'Sarah Brown', phone: '555-0106', email: 'sarah.b@example.com', address: '123 Elm St, Uptown' },
  { name: 'David Miller', phone: '555-0107', email: 'david.miller@example.com', address: '456 Walnut Dr, Westside' },
  { name: 'Lisa Taylor', phone: '555-0108', email: 'lisa.taylor@example.com', address: '789 Cherry Ct, Eastside' },
  { name: 'James Anderson', phone: '555-0109', email: 'j.anderson@example.com', address: '321 Ash Way, Northpark' },
  { name: 'Mary Thomas', phone: '555-0110', email: 'mary.thomas@example.com', address: '654 Spruce Trl, Southpark' },
  { name: 'William Jackson', phone: '555-0111', email: 'william.j@example.com', address: '987 Fir Cir, Midtown' },
  { name: 'Elizabeth White', phone: '555-0112', email: 'e.white@example.com', address: '147 Willow Pl, Oldtown' },
  { name: 'Richard Harris', phone: '555-0113', email: 'richard.h@example.com', address: '258 Poplar Ter, Newville' },
  { name: 'Jessica Martin', phone: '555-0114', email: 'jessica.m@example.com', address: '369 Sycamore Sq, Fairview' },
  { name: 'Charles Thompson', phone: '555-0115', email: 'charles.t@example.com', address: '159 Magnolia Pkwy, Brookside' }
];

// 150+ Realistic Medicines covering major therapeutic categories
const medicinesList = [
  // Antibiotics
  { name: 'Amoxicillin', dosage: '500mg', cat: 'Antibiotics', cost: 12.00, price: 25.00, qty: 300 },
  { name: 'Azithromycin', dosage: '250mg', cat: 'Antibiotics', cost: 15.00, price: 35.00, qty: 150 },
  { name: 'Ciprofloxacin', dosage: '500mg', cat: 'Antibiotics', cost: 10.00, price: 28.00, qty: 100 },
  { name: 'Doxycycline', dosage: '100mg', cat: 'Antibiotics', cost: 8.00, price: 22.00, qty: 250 },
  { name: 'Cephalexin', dosage: '500mg', cat: 'Antibiotics', cost: 14.00, price: 30.00, qty: 120 },
  { name: 'Clindamycin', dosage: '300mg', cat: 'Antibiotics', cost: 18.00, price: 42.00, qty: 80 },
  { name: 'Metronidazole', dosage: '500mg', cat: 'Antibiotics', cost: 9.00, price: 20.00, qty: 180 },
  { name: 'Levofloxacin', dosage: '500mg', cat: 'Antibiotics', cost: 22.00, price: 55.00, qty: 60 },
  { name: 'Sulfamethoxazole', dosage: '800mg', cat: 'Antibiotics', cost: 11.00, price: 24.00, qty: 140 },
  { name: 'Trimethoprim', dosage: '100mg', cat: 'Antibiotics', cost: 7.50, price: 18.00, qty: 200 },
  { name: 'Cefdinir', dosage: '300mg', cat: 'Antibiotics', cost: 25.00, price: 60.00, qty: 50 },
  { name: 'Nitrofurantoin', dosage: '100mg', cat: 'Antibiotics', cost: 13.00, price: 32.00, qty: 90 },

  // Painkillers / NSAIDs
  { name: 'Ibuprofen', dosage: '400mg', cat: 'Pain Relief', cost: 4.00, price: 12.00, qty: 500 },
  { name: 'Paracetamol', dosage: '500mg', cat: 'Pain Relief', cost: 3.00, price: 10.00, qty: 600 },
  { name: 'Naproxen', dosage: '500mg', cat: 'Pain Relief', cost: 6.00, price: 18.00, qty: 350 },
  { name: 'Diclofenac', dosage: '50mg', cat: 'Pain Relief', cost: 5.50, price: 16.00, qty: 250 },
  { name: 'Celecoxib', dosage: '200mg', cat: 'Pain Relief', cost: 15.00, price: 40.00, qty: 120 },
  { name: 'Meloxicam', dosage: '15mg', cat: 'Pain Relief', cost: 8.00, price: 25.00, qty: 180 },
  { name: 'Ketorolac', dosage: '10mg', cat: 'Pain Relief', cost: 10.00, price: 30.00, qty: 90 },
  { name: 'Aspirin', dosage: '81mg', cat: 'Pain Relief', cost: 2.00, price: 8.00, qty: 800 },
  { name: 'Tramadol', dosage: '50mg', cat: 'Pain Relief', cost: 12.00, price: 35.00, qty: 150 },
  { name: 'Hydrocodone', dosage: '5mg', cat: 'Pain Relief', cost: 20.00, price: 60.00, qty: 50 },
  { name: 'Oxycodone', dosage: '5mg', cat: 'Pain Relief', cost: 25.00, price: 75.00, qty: 40 },
  { name: 'Acetaminophen', dosage: '325mg', cat: 'Pain Relief', cost: 2.50, price: 9.00, qty: 550 },

  // Cardiovascular (Antihypertensives, Statins, Blood Thinners)
  { name: 'Lisinopril', dosage: '10mg', cat: 'Cardiovascular', cost: 5.00, price: 15.00, qty: 400 },
  { name: 'Amlodipine', dosage: '5mg', cat: 'Cardiovascular', cost: 6.00, price: 18.00, qty: 380 },
  { name: 'Losartan', dosage: '50mg', cat: 'Cardiovascular', cost: 7.00, price: 20.00, qty: 320 },
  { name: 'Valsartan', dosage: '80mg', cat: 'Cardiovascular', cost: 9.00, price: 25.00, qty: 150 },
  { name: 'Metoprolol', dosage: '25mg', cat: 'Cardiovascular', cost: 5.50, price: 16.00, qty: 450 },
  { name: 'Atenolol', dosage: '50mg', cat: 'Cardiovascular', cost: 4.50, price: 14.00, qty: 200 },
  { name: 'Carvedilol', dosage: '3.125mg', cat: 'Cardiovascular', cost: 8.00, price: 22.00, qty: 180 },
  { name: 'Clonidine', dosage: '0.1mg', cat: 'Cardiovascular', cost: 6.50, price: 19.00, qty: 120 },
  { name: 'Diltiazem', dosage: '120mg', cat: 'Cardiovascular', cost: 10.00, price: 28.00, qty: 100 },
  { name: 'Verapamil', dosage: '80mg', cat: 'Cardiovascular', cost: 11.00, price: 30.00, qty: 90 },
  { name: 'Atorvastatin', dosage: '20mg', cat: 'Cardiovascular', cost: 8.00, price: 24.00, qty: 500 },
  { name: 'Simvastatin', dosage: '20mg', cat: 'Cardiovascular', cost: 6.00, price: 18.00, qty: 400 },
  { name: 'Rosuvastatin', dosage: '10mg', cat: 'Cardiovascular', cost: 15.00, price: 45.00, qty: 250 },
  { name: 'Pravastatin', dosage: '20mg', cat: 'Cardiovascular', cost: 9.00, price: 26.00, qty: 150 },
  { name: 'Lovastatin', dosage: '20mg', cat: 'Cardiovascular', cost: 7.50, price: 22.00, qty: 100 },
  { name: 'Warfarin', dosage: '5mg', cat: 'Cardiovascular', cost: 4.00, price: 12.00, qty: 200 },
  { name: 'Rivaroxaban', dosage: '20mg', cat: 'Cardiovascular', cost: 40.00, price: 120.00, qty: 80 },
  { name: 'Apixaban', dosage: '5mg', cat: 'Cardiovascular', cost: 45.00, price: 135.00, qty: 70 },
  { name: 'Clopidogrel', dosage: '75mg', cat: 'Cardiovascular', cost: 12.00, price: 35.00, qty: 300 },
  { name: 'Spironolactone', dosage: '25mg', cat: 'Cardiovascular', cost: 7.00, price: 20.00, qty: 150 },
  { name: 'Furosemide', dosage: '40mg', cat: 'Cardiovascular', cost: 5.00, price: 15.00, qty: 280 },
  { name: 'Hydrochlorothiazide', dosage: '25mg', cat: 'Cardiovascular', cost: 4.00, price: 12.00, qty: 350 },

  // Antidiabetics
  { name: 'Metformin', dosage: '500mg', cat: 'Antidiabetics', cost: 4.50, price: 14.00, qty: 600 },
  { name: 'Glipizide', dosage: '5mg', cat: 'Antidiabetics', cost: 6.00, price: 18.00, qty: 250 },
  { name: 'Glyburide', dosage: '2.5mg', cat: 'Antidiabetics', cost: 5.50, price: 16.00, qty: 150 },
  { name: 'Glimepiride', dosage: '2mg', cat: 'Antidiabetics', cost: 7.00, price: 20.00, qty: 200 },
  { name: 'Pioglitazone', dosage: '15mg', cat: 'Antidiabetics', cost: 12.00, price: 35.00, qty: 120 },
  { name: 'Sitagliptin', dosage: '100mg', cat: 'Antidiabetics', cost: 35.00, price: 100.00, qty: 80 },
  { name: 'Insulin Glargine', dosage: '100IU', cat: 'Antidiabetics', cost: 50.00, price: 150.00, qty: 40 },
  { name: 'Insulin Lispro', dosage: '100IU', cat: 'Antidiabetics', cost: 45.00, price: 135.00, qty: 45 },
  { name: 'Empagliflozin', dosage: '10mg', cat: 'Antidiabetics', cost: 40.00, price: 120.00, qty: 60 },
  { name: 'Dapagliflozin', dosage: '5mg', cat: 'Antidiabetics', cost: 38.00, price: 115.00, qty: 65 },

  // Gastrointestinal
  { name: 'Omeprazole', dosage: '20mg', cat: 'Gastrointestinal', cost: 8.00, price: 24.00, qty: 450 },
  { name: 'Pantoprazole', dosage: '40mg', cat: 'Gastrointestinal', cost: 10.00, price: 30.00, qty: 300 },
  { name: 'Lansoprazole', dosage: '15mg', cat: 'Gastrointestinal', cost: 9.00, price: 26.00, qty: 200 },
  { name: 'Esomeprazole', dosage: '40mg', cat: 'Gastrointestinal', cost: 12.00, price: 35.00, qty: 250 },
  { name: 'Ranitidine', dosage: '150mg', cat: 'Gastrointestinal', cost: 5.00, price: 15.00, qty: 150 },
  { name: 'Famotidine', dosage: '20mg', cat: 'Gastrointestinal', cost: 6.00, price: 18.00, qty: 280 },
  { name: 'Ondansetron', dosage: '4mg', cat: 'Gastrointestinal', cost: 15.00, price: 45.00, qty: 120 },
  { name: 'Promethazine', dosage: '25mg', cat: 'Gastrointestinal', cost: 10.00, price: 28.00, qty: 100 },
  { name: 'Metoclopramide', dosage: '10mg', cat: 'Gastrointestinal', cost: 8.00, price: 22.00, qty: 140 },
  { name: 'Dicyclomine', dosage: '20mg', cat: 'Gastrointestinal', cost: 7.00, price: 20.00, qty: 90 },

  // Antidepressants & Anxiolytics
  { name: 'Sertraline', dosage: '50mg', cat: 'Mental Health', cost: 9.00, price: 26.00, qty: 350 },
  { name: 'Fluoxetine', dosage: '20mg', cat: 'Mental Health', cost: 8.00, price: 24.00, qty: 300 },
  { name: 'Citalopram', dosage: '20mg', cat: 'Mental Health', cost: 10.00, price: 28.00, qty: 250 },
  { name: 'Escitalopram', dosage: '10mg', cat: 'Mental Health', cost: 12.00, price: 35.00, qty: 280 },
  { name: 'Paroxetine', dosage: '20mg', cat: 'Mental Health', cost: 11.00, price: 32.00, qty: 150 },
  { name: 'Duloxetine', dosage: '30mg', cat: 'Mental Health', cost: 15.00, price: 45.00, qty: 180 },
  { name: 'Venlafaxine', dosage: '75mg', cat: 'Mental Health', cost: 14.00, price: 40.00, qty: 140 },
  { name: 'Bupropion', dosage: '150mg', cat: 'Mental Health', cost: 16.00, price: 48.00, qty: 160 },
  { name: 'Alprazolam', dosage: '0.5mg', cat: 'Mental Health', cost: 15.00, price: 50.00, qty: 90 },
  { name: 'Clonazepam', dosage: '0.5mg', cat: 'Mental Health', cost: 12.00, price: 38.00, qty: 110 },
  { name: 'Lorazepam', dosage: '1mg', cat: 'Mental Health', cost: 14.00, price: 42.00, qty: 100 },
  { name: 'Diazepam', dosage: '5mg', cat: 'Mental Health', cost: 10.00, price: 30.00, qty: 130 },
  { name: 'Amitriptyline', dosage: '25mg', cat: 'Mental Health', cost: 7.00, price: 20.00, qty: 150 },
  { name: 'Trazodone', dosage: '50mg', cat: 'Mental Health', cost: 9.00, price: 25.00, qty: 200 },

  // Respiratory
  { name: 'Albuterol', dosage: '90mcg', cat: 'Respiratory', cost: 25.00, price: 65.00, qty: 250 },
  { name: 'Fluticasone', dosage: '50mcg', cat: 'Respiratory', cost: 30.00, price: 85.00, qty: 150 },
  { name: 'Montelukast', dosage: '10mg', cat: 'Respiratory', cost: 15.00, price: 45.00, qty: 300 },
  { name: 'Budesonide', dosage: '160mcg', cat: 'Respiratory', cost: 35.00, price: 95.00, qty: 100 },
  { name: 'Salmeterol', dosage: '50mcg', cat: 'Respiratory', cost: 40.00, price: 110.00, qty: 80 },
  { name: 'Ipratropium', dosage: '17mcg', cat: 'Respiratory', cost: 20.00, price: 55.00, qty: 120 },
  { name: 'Tiotropium', dosage: '18mcg', cat: 'Respiratory', cost: 45.00, price: 130.00, qty: 60 },
  { name: 'Benzonatate', dosage: '100mg', cat: 'Respiratory', cost: 12.00, price: 35.00, qty: 140 },

  // Antihistamines & Allergy
  { name: 'Cetirizine', dosage: '10mg', cat: 'Antihistamines', cost: 5.00, price: 15.00, qty: 400 },
  { name: 'Loratadine', dosage: '10mg', cat: 'Antihistamines', cost: 5.50, price: 16.00, qty: 350 },
  { name: 'Fexofenadine', dosage: '180mg', cat: 'Antihistamines', cost: 8.00, price: 24.00, qty: 200 },
  { name: 'Diphenhydramine', dosage: '25mg', cat: 'Antihistamines', cost: 4.00, price: 12.00, qty: 500 },
  { name: 'Hydroxyzine', dosage: '25mg', cat: 'Antihistamines', cost: 7.00, price: 20.00, qty: 150 },
  { name: 'Levocetirizine', dosage: '5mg', cat: 'Antihistamines', cost: 10.00, price: 28.00, qty: 120 },
  { name: 'Promethazine DM', dosage: '6.25mg', cat: 'Antihistamines', cost: 12.00, price: 35.00, qty: 90 },

  // Muscle Relaxants & Neuropathy
  { name: 'Gabapentin', dosage: '300mg', cat: 'Neurology', cost: 10.00, price: 28.00, qty: 300 },
  { name: 'Pregabalin', dosage: '75mg', cat: 'Neurology', cost: 20.00, price: 60.00, qty: 150 },
  { name: 'Cyclobenzaprine', dosage: '10mg', cat: 'Neurology', cost: 8.00, price: 24.00, qty: 250 },
  { name: 'Tizanidine', dosage: '4mg', cat: 'Neurology', cost: 12.00, price: 35.00, qty: 120 },
  { name: 'Methocarbamol', dosage: '500mg', cat: 'Neurology', cost: 9.00, price: 26.00, qty: 100 },
  { name: 'Baclofen', dosage: '10mg', cat: 'Neurology', cost: 11.00, price: 30.00, qty: 90 },

  // Hormones & Steroids
  { name: 'Levothyroxine', dosage: '50mcg', cat: 'Hormones', cost: 4.00, price: 12.00, qty: 500 },
  { name: 'Prednisone', dosage: '5mg', cat: 'Hormones', cost: 5.00, price: 15.00, qty: 300 },
  { name: 'Dexamethasone', dosage: '4mg', cat: 'Hormones', cost: 6.00, price: 18.00, qty: 150 },
  { name: 'Hydrocortisone', dosage: '20mg', cat: 'Hormones', cost: 8.00, price: 22.00, qty: 120 },
  { name: 'Estradiol', dosage: '1mg', cat: 'Hormones', cost: 15.00, price: 45.00, qty: 90 },
  { name: 'Progesterone', dosage: '100mg', cat: 'Hormones', cost: 18.00, price: 50.00, qty: 80 },

  // Antivirals & Antifungals
  { name: 'Fluconazole', dosage: '150mg', cat: 'Antifungal', cost: 10.00, price: 28.00, qty: 150 },
  { name: 'Acyclovir', dosage: '400mg', cat: 'Antiviral', cost: 12.00, price: 35.00, qty: 120 },
  { name: 'Valacyclovir', dosage: '500mg', cat: 'Antiviral', cost: 20.00, price: 60.00, qty: 80 },
  { name: 'Ketoconazole', dosage: '2%', cat: 'Antifungal', cost: 15.00, price: 42.00, qty: 100 },
  { name: 'Clotrimazole', dosage: '1%', cat: 'Antifungal', cost: 8.00, price: 24.00, qty: 200 },
  { name: 'Oseltamivir', dosage: '75mg', cat: 'Antiviral', cost: 45.00, price: 120.00, qty: 40 },

  // Gout & Arthritis
  { name: 'Allopurinol', dosage: '100mg', cat: 'Rheumatology', cost: 6.00, price: 18.00, qty: 200 },
  { name: 'Colchicine', dosage: '0.6mg', cat: 'Rheumatology', cost: 15.00, price: 45.00, qty: 90 },
  { name: 'Methotrexate', dosage: '2.5mg', cat: 'Rheumatology', cost: 20.00, price: 60.00, qty: 70 },

  // Vitamins & Supplements
  { name: 'Vitamin D3', dosage: '50000IU', cat: 'Vitamins', cost: 12.00, price: 35.00, qty: 300 },
  { name: 'Folic Acid', dosage: '1mg', cat: 'Vitamins', cost: 4.00, price: 12.00, qty: 400 },
  { name: 'Cyanocobalamin', dosage: '1000mcg', cat: 'Vitamins', cost: 8.00, price: 24.00, qty: 250 },
  { name: 'Ferrous Sulfate', dosage: '325mg', cat: 'Vitamins', cost: 5.00, price: 15.00, qty: 350 },
  { name: 'Calcium Carbonate', dosage: '600mg', cat: 'Vitamins', cost: 6.00, price: 18.00, qty: 300 },

  // Special conditions to show UI features
  { name: 'Epinephrine', dosage: '0.3mg', cat: 'Emergency', cost: 150.00, price: 350.00, qty: 2 }, // Very low stock
  { name: 'Naloxone', dosage: '4mg', cat: 'Emergency', cost: 50.00, price: 140.00, qty: 0 }, // Out of stock
  { name: 'Nitroglycerin', dosage: '0.4mg', cat: 'Emergency', cost: 20.00, price: 60.00, qty: 15 }, // Low stock
  { name: 'Glucagon', dosage: '1mg', cat: 'Emergency', cost: 100.00, price: 280.00, qty: 0 }, // Out of stock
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

    console.log("Connected to Database. Purging old data...");

    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE sale_items');
    await connection.query('TRUNCATE TABLE sales');
    await connection.query('TRUNCATE TABLE inventory_logs');
    await connection.query('TRUNCATE TABLE notifications');
    await connection.query('TRUNCATE TABLE medicines');
    await connection.query('TRUNCATE TABLE suppliers');
    await connection.query('TRUNCATE TABLE customers');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log("Database Purged. Seeding Suppliers...");

    const insertedSuppliers = [];
    for (const sup of suppliersList) {
      const [res] = await connection.query(
        'INSERT INTO suppliers (name, contact_phone, email, address) VALUES (?, ?, ?, ?)',
        [sup.name, sup.contact, sup.email, sup.address]
      );
      insertedSuppliers.push(res.insertId);
    }

    console.log("Seeding Customers...");
    const insertedCustomers = [];
    for (const cust of customersList) {
      const [res] = await connection.query(
        'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
        [cust.name, cust.phone, cust.email, cust.address]
      );
      insertedCustomers.push(res.insertId);
    }

    console.log(`Seeding ${medicinesList.length} Medicines...`);
    const insertedMedicines = [];
    
    const today = new Date();
    const expirySoon = new Date(today);
    expirySoon.setDate(expirySoon.getDate() + 15);
    const expiryLate = new Date(today);
    expiryLate.setFullYear(expiryLate.getFullYear() + 2);

    for (let i = 0; i < medicinesList.length; i++) {
      const med = medicinesList[i];
      const supId = insertedSuppliers[i % insertedSuppliers.length]; 
      const batch = `BTH-${Math.floor(Math.random() * 9000) + 1000}`;
      
      const expDate = (i % 7 === 0) ? expirySoon.toISOString().split('T')[0] : expiryLate.toISOString().split('T')[0];

      const [res] = await connection.query(`
        INSERT INTO medicines (name, category, batch_number, cost_price, price, quantity, low_stock_threshold, supplier_id, description, expiry_date)
        VALUES (?, ?, ?, ?, ?, ?, 20, ?, ?, ?)
      `, [`${med.name} ${med.dosage}`, med.cat, batch, med.cost, med.price, med.qty, supId, `High quality ${med.cat}`, expDate]);
      
      insertedMedicines.push({ id: res.insertId, price: med.price, cost: med.cost });

      if (med.qty > 0) {
        await connection.query(`
          INSERT INTO inventory_logs (medicine_id, type, quantity, reason)
          VALUES (?, 'IN', ?, 'Initial Demo Stock')
        `, [res.insertId, med.qty]);
      }
    }

    console.log("Seeding Sales Data (Last 30 Days)...");
    let adminUserId = 1;
    const [users] = await connection.query('SELECT id FROM users WHERE username="admin" LIMIT 1');
    if (users.length > 0) adminUserId = users[0].id;

    for (let i = 0; i < 60; i++) {
      const saleDate = new Date(today);
      saleDate.setDate(saleDate.getDate() - Math.floor(Math.random() * 30));
      
      let subtotal = 0;
      const saleItems = [];
      
      const numItems = Math.floor(Math.random() * 5) + 1;
      for (let j = 0; j < numItems; j++) {
        const rMed = insertedMedicines[Math.floor(Math.random() * insertedMedicines.length)];
        const qty = Math.floor(Math.random() * 4) + 1;
        const itemTotal = qty * rMed.price;
        subtotal += itemTotal;
        saleItems.push({ medId: rMed.id, qty, unitPrice: rMed.price, total: itemTotal });
      }

      const tax = subtotal * 0.05;
      const net = subtotal + tax;

      // 80% chance to have a registered customer, 20% walk-in (null)
      const custId = Math.random() > 0.2 ? insertedCustomers[Math.floor(Math.random() * insertedCustomers.length)] : null;

      const [saleRes] = await connection.query(`
        INSERT INTO sales (customer_id, user_id, total_amount, tax, discount, net_amount, created_at)
        VALUES (?, ?, ?, ?, 0, ?, ?)
      `, [custId, adminUserId, subtotal, tax, net, saleDate.toISOString().slice(0, 19).replace('T', ' ')]);

      const saleId = saleRes.insertId;

      for (const item of saleItems) {
        await connection.query(`
          INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, total_price)
          VALUES (?, ?, ?, ?, ?)
        `, [saleId, item.medId, item.qty, item.unitPrice, item.total]);
      }
    }

    console.log("Triggering Notification System...");
    const notificationController = require('../controllers/notificationController');
    if (notificationController.triggerStockAlerts) {
      await notificationController.triggerStockAlerts(connection);
    }

    console.log("=========================================");
    console.log("SUCCESS! Comprehensive Demo Data Seeded.");
    console.log(`${medicinesList.length} Medicines, ${suppliersList.length} Suppliers, ${customersList.length} Customers, 60 Sales Records created.`);
    console.log("=========================================");

  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    if (connection) await connection.end();
    process.exit();
  }
}

seedData();
