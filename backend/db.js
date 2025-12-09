const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'postgres',
  password: process.env.DB_PASSWORD || '123456789@01',
  port: process.env.DB_PORT || 5433,
});

// Test connection
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Initialize database schema
const initDatabase = async () => {
  try {
    // Test connection first
    console.log('Testing database connection...');
    const testQuery = await pool.query('SELECT NOW()');
    console.log('Database connection successful. Current time:', testQuery.rows[0].now);

    // Check if users table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);
    
    if (tableCheck.rows[0].exists) {
      console.log('Users table already exists');
    } else {
      console.log('Creating users table...');
    }

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        cnic VARCHAR(50),
        contact_number VARCHAR(50),
        account_type VARCHAR(50),
        initial_balance DECIMAL(15, 2) DEFAULT 0,
        account_number VARCHAR(50) UNIQUE,
        iban VARCHAR(50),
        balance DECIMAL(15, 2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Active',
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create admins table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        secret_code VARCHAR(255),
        role VARCHAR(50) DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create banks table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS banks (
        id SERIAL PRIMARY KEY,
        bank_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        country VARCHAR(100),
        assets DECIMAL(20, 2),
        joined_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create transactions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        transaction_id VARCHAR(50) UNIQUE NOT NULL,
        user_id INTEGER REFERENCES users(id),
        from_bank VARCHAR(255),
        to_bank VARCHAR(255),
        amount DECIMAL(15, 2) NOT NULL,
        type VARCHAR(100),
        status VARCHAR(50) DEFAULT 'completed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create beneficiaries table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS beneficiaries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        name VARCHAR(255) NOT NULL,
        account VARCHAR(255) NOT NULL,
        bank VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create complaints table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS complaints (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        user_name VARCHAR(255),
        user_email VARCHAR(255),
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default banks if not exists (40 banks)
    const banksCheck = await pool.query('SELECT COUNT(*) as count FROM banks');
    const bankCount = parseInt(banksCheck.rows[0].count);
    
    if (bankCount < 40) {
      const defaultBanks = [
        // USA Banks
        { bank_id: 'B001', name: 'Global Trust Bank', country: 'USA', assets: 3100000000000, joined_date: '2005-03-15' },
        { bank_id: 'B002', name: 'National Commerce Bank', country: 'USA', assets: 2500000000000, joined_date: '2002-08-20' },
        { bank_id: 'B003', name: 'Pioneer Financial', country: 'USA', assets: 1800000000000, joined_date: '2010-11-01' },
        { bank_id: 'B004', name: 'Unity Savings & Loan', country: 'USA', assets: 950000000000, joined_date: '2015-06-10' },
        { bank_id: 'B005', name: 'Keystone Industrial Bank', country: 'USA', assets: 1200000000000, joined_date: '2008-09-22' },
        { bank_id: 'B006', name: 'Chase Bank', country: 'USA', assets: 3500000000000, joined_date: '1998-01-10' },
        { bank_id: 'B007', name: 'Bank of America', country: 'USA', assets: 3200000000000, joined_date: '1995-05-20' },
        { bank_id: 'B008', name: 'Wells Fargo', country: 'USA', assets: 2800000000000, joined_date: '1992-03-15' },
        { bank_id: 'B009', name: 'Citibank', country: 'USA', assets: 2700000000000, joined_date: '1990-07-08' },
        { bank_id: 'B010', name: 'JPMorgan Chase', country: 'USA', assets: 3800000000000, joined_date: '2000-01-01' },
        { bank_id: 'B011', name: 'Goldman Sachs', country: 'USA', assets: 1500000000000, joined_date: '2003-09-12' },
        { bank_id: 'B012', name: 'Morgan Stanley', country: 'USA', assets: 1400000000000, joined_date: '2004-11-25' },
        { bank_id: 'B013', name: 'US Bank', country: 'USA', assets: 600000000000, joined_date: '2012-04-18' },
        { bank_id: 'B014', name: 'PNC Bank', country: 'USA', assets: 550000000000, joined_date: '2013-06-30' },
        { bank_id: 'B015', name: 'Capital One', country: 'USA', assets: 450000000000, joined_date: '2014-08-14' },
        
        // UK Banks
        { bank_id: 'B016', name: 'HSBC Holdings', country: 'UK', assets: 2900000000000, joined_date: '1995-02-10' },
        { bank_id: 'B017', name: 'Barclays', country: 'UK', assets: 1800000000000, joined_date: '1998-06-22' },
        { bank_id: 'B018', name: 'Standard Chartered', country: 'UK', assets: 800000000000, joined_date: '2001-03-05' },
        { bank_id: 'B019', name: 'Lloyds Banking Group', country: 'UK', assets: 1200000000000, joined_date: '2006-09-18' },
        { bank_id: 'B020', name: 'NatWest Group', country: 'UK', assets: 1000000000000, joined_date: '2007-11-20' },
        { bank_id: 'B021', name: 'Royal Bank of Scotland', country: 'UK', assets: 900000000000, joined_date: '2008-04-12' },
        
        // European Banks
        { bank_id: 'B022', name: 'Deutsche Bank', country: 'Germany', assets: 1600000000000, joined_date: '1996-08-15' },
        { bank_id: 'B023', name: 'UBS Group', country: 'Switzerland', assets: 1100000000000, joined_date: '2002-05-28' },
        { bank_id: 'B024', name: 'Credit Suisse', country: 'Switzerland', assets: 850000000000, joined_date: '2003-07-10' },
        { bank_id: 'B025', name: 'BNP Paribas', country: 'France', assets: 2500000000000, joined_date: '1994-12-01' },
        { bank_id: 'B026', name: 'Societe Generale', country: 'France', assets: 1500000000000, joined_date: '1997-03-22' },
        { bank_id: 'B027', name: 'Banco Santander', country: 'Spain', assets: 1900000000000, joined_date: '1999-10-05' },
        { bank_id: 'B028', name: 'BBVA', country: 'Spain', assets: 750000000000, joined_date: '2005-02-14' },
        { bank_id: 'B029', name: 'ING Group', country: 'Netherlands', assets: 950000000000, joined_date: '2001-08-30' },
        { bank_id: 'B030', name: 'UniCredit', country: 'Italy', assets: 900000000000, joined_date: '2004-12-08' },
        
        // Asian Banks
        { bank_id: 'B031', name: 'HBL (Habib Bank)', country: 'Pakistan', assets: 25000000000, joined_date: '2010-01-15' },
        { bank_id: 'B032', name: 'Meezan Bank', country: 'Pakistan', assets: 18000000000, joined_date: '2011-03-20' },
        { bank_id: 'B033', name: 'UBL (United Bank Ltd)', country: 'Pakistan', assets: 22000000000, joined_date: '2009-06-10' },
        { bank_id: 'B034', name: 'MCB Bank', country: 'Pakistan', assets: 20000000000, joined_date: '2010-09-25' },
        { bank_id: 'B035', name: 'Bank of China', country: 'China', assets: 4200000000000, joined_date: '1993-04-12' },
        { bank_id: 'B036', name: 'ICBC', country: 'China', assets: 5000000000000, joined_date: '1992-01-20' },
        { bank_id: 'B037', name: 'Mitsubishi UFJ', country: 'Japan', assets: 3200000000000, joined_date: '1991-07-05' },
        { bank_id: 'B038', name: 'Commonwealth Bank', country: 'Australia', assets: 750000000000, joined_date: '2006-11-18' },
        { bank_id: 'B039', name: 'DBS Bank', country: 'Singapore', assets: 550000000000, joined_date: '2008-05-22' },
        { bank_id: 'B040', name: 'Bank of Tokyo', country: 'Japan', assets: 1800000000000, joined_date: '2000-12-30' },
      ];

      for (const bank of defaultBanks) {
        await pool.query(`
          INSERT INTO banks (bank_id, name, country, assets, joined_date)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (bank_id) DO NOTHING
        `, [bank.bank_id, bank.name, bank.country, bank.assets, bank.joined_date]);
      }
      
      console.log(`Inserted ${defaultBanks.length} banks into database`);
    }

    // Insert default transactions if not exists
    const transactionsCheck = await pool.query('SELECT * FROM transactions LIMIT 1');
    if (transactionsCheck.rows.length === 0) {
      const defaultTransactions = [
        { transaction_id: 'T1001', from_bank: 'Global Trust Bank', to_bank: 'National Commerce Bank', amount: 50000000000, type: 'Inter-bank Transfer' },
        { transaction_id: 'T1002', from_bank: 'US Treasury', to_bank: 'Pioneer Financial', amount: 120000000000, type: 'Govt. Securities Purchase' },
        { transaction_id: 'T1003', from_bank: 'Keystone Industrial Bank', to_bank: 'Central Bank', amount: 15000000000, type: 'Discount Window Loan' },
        { transaction_id: 'T1004', from_bank: 'National Commerce Bank', to_bank: 'Unity Savings & Loan', amount: 25000000000, type: 'Inter-bank Transfer' },
        { transaction_id: 'T1005', from_bank: 'Central Bank', to_bank: 'Global Trust Bank', amount: 200000000000, type: 'Open Market Operation' },
      ];

      for (const tx of defaultTransactions) {
        await pool.query(`
          INSERT INTO transactions (transaction_id, from_bank, to_bank, amount, type)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (transaction_id) DO NOTHING
        `, [tx.transaction_id, tx.from_bank, tx.to_bank, tx.amount, tx.type]);
      }
    }

    console.log('Database schema initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail
    });
    throw error; 
  }
};

// Generate account number
const generateAccountNumber = () => {
  return 'US' + Math.floor(Math.random() * 100).toString().padStart(2, '0') + ' ' +
         Math.floor(Math.random() * 10000).toString().padStart(4, '0') + ' ' +
         Math.floor(Math.random() * 10000).toString().padStart(4, '0') + ' ' +
         Math.floor(Math.random() * 10000).toString().padStart(4, '0') + ' ' +
         Math.floor(Math.random() * 10000).toString().padStart(4, '0');
};

// Generate IBAN
const generateIBAN = (accountNumber) => {
  return accountNumber.replace(/\s/g, '');
};

module.exports = {
  pool,
  initDatabase,
  generateAccountNumber,
  generateIBAN
};

