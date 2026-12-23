const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
const fs = require('fs');
const xlsx = require('xlsx');

// Load env configuration
require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;
let sequelize;
let usingPostgres = false;

function createSQLiteConnection() {
  const dbPath = path.resolve(__dirname, process.env.DATABASE_STORAGE || 'database.sqlite');
  const sq = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false,
    retry: {
      match: [/SQLITE_BUSY/, /database is locked/],
      max: 10
    },
    pool: { max: 15, min: 1, acquire: 30000, idle: 10000 }
  });
  console.log('Using SQLite Local File-based Database Connection with Concurrency Pool.');
  return sq;
}

if (databaseUrl) {
  try {
    sequelize = new Sequelize(databaseUrl, {
      dialect: 'postgres',
      dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
      logging: false,
      pool: { max: 5, min: 0, acquire: 10000, idle: 5000 }
    });
    usingPostgres = true;
    console.log('Using PostgreSQL / Supabase Remote Database Connection.');
  } catch (pgInitErr) {
    console.warn('[DB] PostgreSQL init failed, falling back to SQLite:', pgInitErr.message);
    sequelize = createSQLiteConnection();
  }
} else {
  sequelize = createSQLiteConnection();
}


// Model definitions
const Client = sequelize.define('Client', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Email: { type: DataTypes.STRING, allowNull: false },
  Phone: { type: DataTypes.STRING },
  DOB: { type: DataTypes.STRING },
  Persons: { type: DataTypes.INTEGER, defaultValue: 1 },
  Guest_Type: { type: DataTypes.STRING },
  Property: { type: DataTypes.STRING },
  Check_In: { type: DataTypes.STRING },
  Check_Out: { type: DataTypes.STRING },
  Notes: { type: DataTypes.TEXT },
  Status: { type: DataTypes.STRING, defaultValue: 'confirmed' },
  Date_Added: { type: DataTypes.STRING },
  Payment_Status: { type: DataTypes.STRING, defaultValue: 'Unpaid' },
  Payment_ID: { type: DataTypes.STRING },
  Transaction_Ref: { type: DataTypes.STRING },
  Customer_ID: { type: DataTypes.STRING },
  Booking_Mode: { type: DataTypes.STRING, defaultValue: 'normal' },
  Nights: { type: DataTypes.INTEGER, defaultValue: 1 },
  Package_Type: { type: DataTypes.STRING },
  Total_Amount: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'Clients', timestamps: false });

const Property = sequelize.define('Property', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Location: { type: DataTypes.STRING, allowNull: false },
  Type: { type: DataTypes.STRING },
  Price: { type: DataTypes.INTEGER },
  Beds: { type: DataTypes.INTEGER },
  Baths: { type: DataTypes.INTEGER },
  Area: { type: DataTypes.INTEGER },
  Image: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'Active' },
  Date_Added: { type: DataTypes.STRING },
  Inventory: { type: DataTypes.INTEGER, defaultValue: 10 },
  Rating: { type: DataTypes.FLOAT },
  Reviews: { type: DataTypes.INTEGER },
  Latitude: { type: DataTypes.FLOAT },
  Longitude: { type: DataTypes.FLOAT },
  Onboarding_Stage: { type: DataTypes.STRING, defaultValue: 'Draft' },
  Commission_Rate: { type: DataTypes.FLOAT, defaultValue: 15 },
  Registration_Status: { type: DataTypes.STRING, defaultValue: 'Registered' },
  Is_Founding_Partner: { type: DataTypes.BOOLEAN, defaultValue: false },
  Min_Rooms_Checked: { type: DataTypes.BOOLEAN, defaultValue: false },
  Aadhaar_Doc: { type: DataTypes.STRING },
  PAN_Doc: { type: DataTypes.STRING },
  Owner_Photo_Doc: { type: DataTypes.STRING },
  Incorporation_Doc: { type: DataTypes.STRING },
  Authorization_Doc: { type: DataTypes.STRING },
  Ownership_Doc: { type: DataTypes.STRING },
  Rent_Agreement_Doc: { type: DataTypes.STRING },
  NOC_Doc: { type: DataTypes.STRING },
  GST_Doc: { type: DataTypes.STRING },
  Business_Registration_Doc: { type: DataTypes.STRING },
  Partnership_Deed_Doc: { type: DataTypes.STRING },
  Fire_Safety_Doc: { type: DataTypes.STRING },
  Police_Verification_Doc: { type: DataTypes.STRING },
  Trade_License_Doc: { type: DataTypes.STRING },
  FSSAI_Doc: { type: DataTypes.STRING },
  Cancelled_Cheque_Doc: { type: DataTypes.STRING },
  Address: { type: DataTypes.STRING },
  City: { type: DataTypes.STRING },
  State: { type: DataTypes.STRING },
  Pincode: { type: DataTypes.STRING },
  Google_Maps_Link: { type: DataTypes.STRING },
  Contact_Person: { type: DataTypes.STRING },
  Phone: { type: DataTypes.STRING },
  Email: { type: DataTypes.STRING },
  Total_Rooms: { type: DataTypes.INTEGER },
  Available_Rooms: { type: DataTypes.INTEGER },
  Max_Guests: { type: DataTypes.INTEGER },
  Bank_Account_Holder: { type: DataTypes.STRING },
  Bank_Account_Number: { type: DataTypes.STRING },
  Bank_IFSC: { type: DataTypes.STRING },
  Bank_Verification_Note: { type: DataTypes.STRING },
  Checklist_Status: { type: DataTypes.TEXT },
  Correction_Notes: { type: DataTypes.TEXT },
  Policies: { type: DataTypes.TEXT },
  Partner_Agreement_Accepted: { type: DataTypes.BOOLEAN, defaultValue: false },
  Commission_Change_Log: { type: DataTypes.TEXT }
}, { tableName: 'Properties', timestamps: false });

const Inquiry = sequelize.define('Inquiry', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Email: { type: DataTypes.STRING, allowNull: false },
  Type: { type: DataTypes.STRING },
  Message: { type: DataTypes.TEXT },
  Date_Added: { type: DataTypes.STRING }
}, { tableName: 'Inquiries', timestamps: false });

const Review = sequelize.define('Review', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Email: { type: DataTypes.STRING, allowNull: false },
  Rating: { type: DataTypes.INTEGER, allowNull: false },
  Review: { type: DataTypes.TEXT },
  Status: { type: DataTypes.STRING, defaultValue: 'pending' },
  Date_Added: { type: DataTypes.STRING },
  Reply: { type: DataTypes.TEXT }
}, { tableName: 'Reviews', timestamps: false });

const Partner = sequelize.define('Partner', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Email: { type: DataTypes.STRING, allowNull: false, unique: true },
  Password: { type: DataTypes.STRING, allowNull: false },
  Phone: { type: DataTypes.STRING },
  Alternate_Phone: { type: DataTypes.STRING },
  Avatar: { type: DataTypes.STRING },
  Business_Name: { type: DataTypes.STRING },
  Address: { type: DataTypes.STRING },
  City: { type: DataTypes.STRING },
  State: { type: DataTypes.STRING },
  Pincode: { type: DataTypes.STRING },
  Assigned_Properties: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'active' },
  Entity_Type: { type: DataTypes.STRING, defaultValue: 'Individual' },
  Aadhaar: { type: DataTypes.STRING },
  GST: { type: DataTypes.STRING },
  PAN: { type: DataTypes.STRING },
  Bank_Name: { type: DataTypes.STRING },
  Bank_Account_Holder: { type: DataTypes.STRING },
  Bank_Account: { type: DataTypes.STRING },
  Bank_IFSC: { type: DataTypes.STRING },
  Aadhaar_Doc: { type: DataTypes.STRING },
  PAN_Doc: { type: DataTypes.STRING },
  GST_Doc: { type: DataTypes.STRING },
  Cheque_Doc: { type: DataTypes.STRING },
  Address_Proof_Doc: { type: DataTypes.STRING },
  KYC_Remarks: { type: DataTypes.TEXT },
  Verification_Status: { type: DataTypes.STRING, defaultValue: 'pending' },
  Date_Created: { type: DataTypes.STRING }
}, { tableName: 'Partners', timestamps: false });

const AuditLog = sequelize.define('AuditLog', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Timestamp: { type: DataTypes.STRING },
  Email: { type: DataTypes.STRING },
  Role: { type: DataTypes.STRING },
  Action: { type: DataTypes.STRING },
  Details: { type: DataTypes.TEXT },
  IP: { type: DataTypes.STRING },
  User_Agent: { type: DataTypes.STRING }
}, { tableName: 'AuditLogs', timestamps: false });

const Ticket = sequelize.define('Ticket', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Partner_Email: { type: DataTypes.STRING },
  Subject: { type: DataTypes.STRING },
  Category: { type: DataTypes.STRING },
  Message: { type: DataTypes.TEXT },
  Status: { type: DataTypes.STRING, defaultValue: 'open' },
  Reply: { type: DataTypes.TEXT },
  Date_Created: { type: DataTypes.STRING }
}, { tableName: 'Tickets', timestamps: false });

const Notification = sequelize.define('Notification', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Recipient_Email: { type: DataTypes.STRING },
  Title: { type: DataTypes.STRING },
  Message: { type: DataTypes.TEXT },
  Status: { type: DataTypes.STRING, defaultValue: 'unread' },
  Date_Created: { type: DataTypes.STRING }
}, { tableName: 'Notifications', timestamps: false });

const Payout = sequelize.define('Payout', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Partner: { type: DataTypes.STRING, allowNull: false },
  Amount: { type: DataTypes.INTEGER, allowNull: false },
  Date: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'pending_approval' }
}, { tableName: 'Payouts', timestamps: false });

const PartnerMeta = sequelize.define('PartnerMeta', {
  Property_ID: { type: DataTypes.INTEGER, primaryKey: true },
  Room_Categories: { type: DataTypes.TEXT },
  Inventory: { type: DataTypes.INTEGER, defaultValue: 10 },
  Seasonal_Price: { type: DataTypes.INTEGER, defaultValue: 0 },
  Weekend_Price: { type: DataTypes.INTEGER, defaultValue: 0 },
  Discounts: { type: DataTypes.TEXT },
  Blocked_Dates: { type: DataTypes.TEXT },
  Policies: { type: DataTypes.TEXT },
  Amenities: { type: DataTypes.TEXT },
  Check_In_Out: { type: DataTypes.TEXT }
}, { tableName: 'PartnerMeta', timestamps: false });

const Task = sequelize.define('Task', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Task_Name: { type: DataTypes.STRING },
  Assigned_To: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'Pending' },
  Date_Created: { type: DataTypes.STRING }
}, { tableName: 'Tasks', timestamps: false });

const City = sequelize.define('City', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Status: { type: DataTypes.STRING, defaultValue: 'Target' },
  Launch_Quarter_Planned: { type: DataTypes.STRING },
  Launch_Date_Actual: { type: DataTypes.STRING },
  Target_Hotel_Count: { type: DataTypes.INTEGER },
  Signed_Hotel_Count: { type: DataTypes.INTEGER },
  Budget_Allocated: { type: DataTypes.INTEGER },
  City_Manager_ID: { type: DataTypes.STRING },
  Market_Notes: { type: DataTypes.TEXT },
  Oyo_Property_Count: { type: DataTypes.INTEGER },
  Avg_Price_Point: { type: DataTypes.INTEGER },
  Created_At: { type: DataTypes.STRING },
  Updated_At: { type: DataTypes.STRING },
  Updated_By: { type: DataTypes.STRING }
}, { tableName: 'Cities', timestamps: false });

const Pipeline = sequelize.define('Pipeline', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  City_ID: { type: DataTypes.INTEGER },
  Hotel_Lead_Name: { type: DataTypes.STRING },
  Stage: { type: DataTypes.STRING },
  Stage_Updated_At: { type: DataTypes.STRING },
  Stuck_Flag: { type: DataTypes.STRING, defaultValue: 'false' },
  Notes: { type: DataTypes.TEXT },
  Updated_By: { type: DataTypes.STRING }
}, { tableName: 'Pipeline', timestamps: false });

const StatusHistory = sequelize.define('StatusHistory', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  City_ID: { type: DataTypes.INTEGER },
  Old_Status: { type: DataTypes.STRING },
  New_Status: { type: DataTypes.STRING },
  Changed_By: { type: DataTypes.STRING },
  Changed_At: { type: DataTypes.STRING },
  Reason: { type: DataTypes.TEXT }
}, { tableName: 'StatusHistory', timestamps: false });

const ApprovalQueue = sequelize.define('ApprovalQueue', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  City_ID: { type: DataTypes.INTEGER },
  Proposed_Status: { type: DataTypes.STRING },
  Reason: { type: DataTypes.TEXT },
  Submitted_By: { type: DataTypes.STRING },
  Submitted_At: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'Pending' },
  Comment: { type: DataTypes.TEXT },
  Handled_By: { type: DataTypes.STRING },
  Handled_At: { type: DataTypes.STRING }
}, { tableName: 'ApprovalQueue', timestamps: false });

const Role = sequelize.define('Role', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Description: { type: DataTypes.TEXT },
  Console_Type: { type: DataTypes.STRING },
  Is_System_Default: { type: DataTypes.STRING, defaultValue: 'false' },
  Created_By: { type: DataTypes.STRING },
  Created_At: { type: DataTypes.STRING }
}, { tableName: 'Roles', timestamps: false });

const Permission = sequelize.define('Permission', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Role_ID: { type: DataTypes.INTEGER },
  Module_ID: { type: DataTypes.STRING },
  Can_View: { type: DataTypes.STRING, defaultValue: 'false' },
  Can_Add: { type: DataTypes.STRING, defaultValue: 'false' },
  Can_Edit: { type: DataTypes.STRING, defaultValue: 'false' },
  Can_Delete: { type: DataTypes.STRING, defaultValue: 'false' },
  Can_Approve: { type: DataTypes.STRING, defaultValue: 'false' },
  Scope: { type: DataTypes.STRING }
}, { tableName: 'Permissions', timestamps: false });

const User = sequelize.define('User', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Email: { type: DataTypes.STRING, allowNull: false, unique: true },
  Password: { type: DataTypes.STRING, allowNull: false },
  Phone: { type: DataTypes.STRING },
  Role_ID: { type: DataTypes.INTEGER },
  Assigned_City_ID: { type: DataTypes.INTEGER },
  Status: { type: DataTypes.STRING, defaultValue: 'Active' },
  Created_By: { type: DataTypes.STRING },
  Last_Login: { type: DataTypes.STRING },
  Avatar: { type: DataTypes.TEXT },
  Profile_Meta: { type: DataTypes.TEXT }
}, { tableName: 'Users', timestamps: false });

const Changelog = sequelize.define('Changelog', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Changed_By: { type: DataTypes.STRING },
  Target_User_ID: { type: DataTypes.INTEGER },
  Old_Permissions: { type: DataTypes.TEXT },
  New_Permissions: { type: DataTypes.TEXT },
  Reason_Note: { type: DataTypes.TEXT },
  Timestamp: { type: DataTypes.STRING }
}, { tableName: 'Changelogs', timestamps: false });

const Employee = sequelize.define('Employee', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  EmployeeID: { type: DataTypes.STRING },
  Name: { type: DataTypes.STRING },
  Email: { type: DataTypes.STRING },
  Role: { type: DataTypes.STRING },
  Cities: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'Active' },
  Documents: { type: DataTypes.STRING }
}, { tableName: 'Employees', timestamps: false });

const Job = sequelize.define('Job', {
  ID: { type: DataTypes.STRING, primaryKey: true },
  Title: { type: DataTypes.STRING },
  Department: { type: DataTypes.STRING },
  Location: { type: DataTypes.STRING },
  Employment_Type: { type: DataTypes.STRING },
  Experience_Level: { type: DataTypes.STRING },
  Salary: { type: DataTypes.STRING },
  Vacancies: { type: DataTypes.STRING },
  Description: { type: DataTypes.TEXT },
  Responsibilities: { type: DataTypes.TEXT },
  Skills: { type: DataTypes.TEXT },
  Qualifications: { type: DataTypes.TEXT },
  Benefits: { type: DataTypes.TEXT },
  Work_Mode: { type: DataTypes.STRING },
  Deadline: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'Open' },
  Date_Added: { type: DataTypes.STRING }
}, { tableName: 'Jobs', timestamps: false });

const Application = sequelize.define('Application', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Job_ID: { type: DataTypes.STRING },
  Name: { type: DataTypes.STRING },
  Email: { type: DataTypes.STRING },
  Phone: { type: DataTypes.STRING },
  Resume: { type: DataTypes.STRING },
  Cover_Letter: { type: DataTypes.TEXT },
  Status: { type: DataTypes.STRING, defaultValue: 'Applied' },
  Applied_At: { type: DataTypes.STRING }
}, { tableName: 'Applications', timestamps: false });

const Customer = sequelize.define('Customer', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Name: { type: DataTypes.STRING, allowNull: false },
  Email: { type: DataTypes.STRING, allowNull: false, unique: true },
  Password: { type: DataTypes.STRING, allowNull: false },
  Phone: { type: DataTypes.STRING },
  Status: { type: DataTypes.STRING, defaultValue: 'Active' },
  Date_Created: { type: DataTypes.STRING }
}, { tableName: 'Customers', timestamps: false });

const Blog = sequelize.define('Blog', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Type: { type: DataTypes.STRING, defaultValue: 'article' },
  Title: { type: DataTypes.STRING, allowNull: false },
  Author: { type: DataTypes.STRING, defaultValue: 'Rishabh Kumar Modanwal' },
  Badge: { type: DataTypes.STRING, defaultValue: 'Official Homzo' },
  Description: { type: DataTypes.TEXT },
  Article_Body: { type: DataTypes.TEXT },
  Photo_Url: { type: DataTypes.TEXT },
  Video_Url: { type: DataTypes.TEXT },
  Thumbnail_Url: { type: DataTypes.TEXT },
  Likes: { type: DataTypes.INTEGER, defaultValue: 0 },
  Created_At: { type: DataTypes.STRING }
}, { tableName: 'Blogs', timestamps: false });

const StayPackage = sequelize.define('StayPackage', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  Property_ID: { type: DataTypes.INTEGER, allowNull: false },
  Property_Name: { type: DataTypes.STRING },
  Partner_Email: { type: DataTypes.STRING },
  Normal_Rate: { type: DataTypes.INTEGER, defaultValue: 0 },
  Extended_Rate: { type: DataTypes.INTEGER, defaultValue: 0 },
  Monthly_Rate: { type: DataTypes.INTEGER, defaultValue: 0 },
  LongTerm_Rate: { type: DataTypes.INTEGER, defaultValue: 0 },
  Extended_Enabled: { type: DataTypes.STRING, defaultValue: 'true' },
  Monthly_Enabled: { type: DataTypes.STRING, defaultValue: 'true' },
  LongTerm_Enabled: { type: DataTypes.STRING, defaultValue: 'true' },
  Min_Stay: { type: DataTypes.INTEGER, defaultValue: 1 },
  Max_Stay: { type: DataTypes.INTEGER, defaultValue: 365 },
  Meal_Charge: { type: DataTypes.INTEGER, defaultValue: 0 },
  Housekeeping_Charge: { type: DataTypes.INTEGER, defaultValue: 0 },
  Extra_Service_Charge: { type: DataTypes.INTEGER, defaultValue: 0 },
  Cancellation_Policy: { type: DataTypes.TEXT },
  Partner_Active: { type: DataTypes.STRING, defaultValue: 'true' },
  Admin_Active: { type: DataTypes.STRING, defaultValue: 'true' },
  Approval_Status: { type: DataTypes.STRING, defaultValue: 'Pending Approval' },
  Rejection_Reason: { type: DataTypes.TEXT },
  Updated_At: { type: DataTypes.STRING },
  Approved_By: { type: DataTypes.STRING },
  Approved_At: { type: DataTypes.STRING }
}, { tableName: 'StayPackages', timestamps: false });

// Helper mapping for seed script
const fileToModelMap = {
  'clients_database.csv': Client,
  'properties_database.csv': Property,
  'inquiries_database.csv': Inquiry,
  'reviews_database.csv': Review,
  'partners_database.csv': Partner,
  'audit_logs_database.csv': AuditLog,
  'tickets_database.csv': Ticket,
  'notifications_database.csv': Notification,
  'partner_meta_database.csv': PartnerMeta,
  'tasks_database.csv': Task,
  'cities_database.csv': City,
  'city_pipeline_database.csv': Pipeline,
  'city_status_history_database.csv': StatusHistory,
  'city_approval_queue_database.csv': ApprovalQueue,
  'roles_database.csv': Role,
  'permissions_database.csv': Permission,
  'users_database.csv': User,
  'permission_changelog_database.csv': Changelog,
  'employees_database.csv': Employee,
  'jobs_database.csv': Job,
  'applications_database.csv': Application,
  'customers_database.csv': Customer,
  'payouts_database.csv': Payout,
  'blogs_database.csv': Blog,
  'stay_packages_database.csv': StayPackage
};

// Read Excel / CSV DB Helper (copied from server.js legacy helper)
function readExcelDb(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const wb = xlsx.readFile(filePath);
    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    return xlsx.utils.sheet_to_json(ws);
  } catch (err) {
    console.error('Error reading CSV for seed:', filePath, err);
    return [];
  }
}

// Database Seeder
async function seedFromCSV() {
  console.log('--- Checking Database Seeding ---');
  const isProduction = process.env.NODE_ENV === 'production';
  for (const [csvFile, model] of Object.entries(fileToModelMap)) {
    if (isProduction) {
      const transactionalFiles = [
        'clients_database.csv',
        'inquiries_database.csv',
        'reviews_database.csv',
        'partners_database.csv',
        'audit_logs_database.csv',
        'tickets_database.csv',
        'tasks_database.csv',
        'payouts_database.csv',
        'applications_database.csv',
        'customers_database.csv',
        'city_status_history_database.csv',
        'city_approval_queue_database.csv',
        'permission_changelog_database.csv',
        'partner_meta_database.csv',
        'notifications_database.csv'
      ];
      if (transactionalFiles.includes(csvFile) && csvFile !== 'partners_database.csv') {
        continue;
      }
    }
    const count = await model.count();
    if (count === 0) {
      const csvPath = path.resolve(__dirname, csvFile);
      if (fs.existsSync(csvPath)) {
        console.log(`Seeding model ${model.name} from ${csvFile}...`);
        const records = readExcelDb(csvPath);
        if (records.length > 0) {
          // Clean up records to match types
          const sanitizedRecords = records.map(record => {
            const clean = { ...record };
            // Ensure ID is matched correctly
            if (clean.ID !== undefined && model !== Job) {
              const parsed = parseInt(clean.ID);
              clean.ID = isNaN(parsed) ? null : parsed;
            }
            if (clean.City_ID !== undefined) {
              const parsed = parseInt(clean.City_ID);
              clean.City_ID = isNaN(parsed) ? null : parsed;
            }
            if (clean.Role_ID !== undefined) {
              const parsed = parseInt(clean.Role_ID);
              clean.Role_ID = isNaN(parsed) ? null : parsed;
            }
            if (clean.Assigned_City_ID !== undefined) {
              const parsed = parseInt(clean.Assigned_City_ID);
              clean.Assigned_City_ID = isNaN(parsed) ? null : parsed;
            }
            if (clean.Persons !== undefined) {
              const parsed = parseInt(clean.Persons);
              clean.Persons = isNaN(parsed) ? null : parsed;
            }
            if (clean.Rating !== undefined) {
              const parsed = parseFloat(clean.Rating);
              clean.Rating = isNaN(parsed) ? null : parsed;
            }
            if (clean.Reviews !== undefined) {
              const parsed = parseInt(clean.Reviews);
              clean.Reviews = isNaN(parsed) ? null : parsed;
            }
            if (clean.Latitude !== undefined) {
              const parsed = parseFloat(clean.Latitude);
              clean.Latitude = isNaN(parsed) ? null : parsed;
            }
            if (clean.Longitude !== undefined) {
              const parsed = parseFloat(clean.Longitude);
              clean.Longitude = isNaN(parsed) ? null : parsed;
            }
            if (clean.Price !== undefined && typeof clean.Price === 'string') {
              // Extract number from price like "₹4,200" or "$45"
              const num = parseInt(clean.Price.replace(/[^0-9]/g, ''));
              clean.Price = isNaN(num) ? null : num;
            }
            if (clean.Inventory !== undefined) {
              const parsed = parseInt(clean.Inventory);
              clean.Inventory = isNaN(parsed) ? null : parsed;
            }
            if (clean.Property_ID !== undefined) {
              const parsed = parseInt(clean.Property_ID);
              clean.Property_ID = isNaN(parsed) ? null : parsed;
            }
            return clean;
          });
          
          try {
            await model.bulkCreate(sanitizedRecords);
            console.log(`Successfully seeded ${sanitizedRecords.length} records into table: ${model.tableName}`);
          } catch (err) {
            console.error(`Failed to bulk insert into ${model.name}:`, err.message);
          }
        }
      }
    }
  }
  console.log('--- Seeding Checks Finished ---');
}

async function initDb() {
  // ── Runtime PostgreSQL reachability check ──────────────────────────────
  // If DATABASE_URL is set but the host is unreachable/deleted, silently
  // switch to SQLite so the server never crashes on startup.
  if (usingPostgres) {
    try {
      await sequelize.authenticate();
      console.log('[DB] PostgreSQL connection verified OK.');
    } catch (pgAuthErr) {
      console.warn('[DB] PostgreSQL unreachable:', pgAuthErr.message);
      console.warn('[DB] Falling back to SQLite automatically...');
      sequelize = createSQLiteConnection();
      usingPostgres = false;
      // Re-bind all models to the new SQLite connection
      const modelNames = Object.keys(sequelize.models);
      if (modelNames.length === 0) {
        // Models not yet defined on new connection — restart is cleanest,
        // but we patch by reassigning the sequelize instance on each model.
        [Client, Property, Inquiry, Review, Partner, AuditLog, Ticket,
         Notification, PartnerMeta, Task, City, Pipeline, StatusHistory,
         ApprovalQueue, Role, Permission, User, Changelog, Employee,
         Job, Application, Customer, Payout, Blog, StayPackage].forEach(m => {
          if (m && m.sequelize) {
            Object.defineProperty(m, 'sequelize', { value: sequelize, configurable: true });
          }
        });
      }
    }
  }
  // ──────────────────────────────────────────────────────────────────────
  try {
    if (usingPostgres) {
      await sequelize.sync({ alter: true });
    } else {
      try {
        await sequelize.query("PRAGMA journal_mode = WAL;");
        await sequelize.query("PRAGMA busy_timeout = 15000;");
        await sequelize.query("PRAGMA synchronous = NORMAL;");
        console.log('SQLite WAL mode (concurrent read/write) & 15s busy timeout active.');
      } catch (pe) {
        console.warn('Notice setting SQLite WAL pragmas:', pe.message);
      }

      await sequelize.sync();
      // Ensure any newly added columns in SQLite are safely created
      const [cols] = await sequelize.query("PRAGMA table_info(Partners);");
      const colNames = cols.map(c => c.name);
      const newCols = [
        ['Alternate_Phone', 'TEXT'],
        ['Avatar', 'TEXT'],
        ['Business_Name', 'TEXT'],
        ['Address', 'TEXT'],
        ['City', 'TEXT'],
        ['State', 'TEXT'],
        ['Pincode', 'TEXT'],
        ['Entity_Type', 'TEXT DEFAULT "Individual"'],
        ['Aadhaar', 'TEXT'],
        ['Bank_Name', 'TEXT'],
        ['Bank_Account_Holder', 'TEXT'],
        ['Aadhaar_Doc', 'TEXT'],
        ['PAN_Doc', 'TEXT'],
        ['GST_Doc', 'TEXT'],
        ['Cheque_Doc', 'TEXT'],
        ['Address_Proof_Doc', 'TEXT'],
        ['KYC_Remarks', 'TEXT']
      ];
      for (const [col, colType] of newCols) {
        if (!colNames.includes(col)) {
          await sequelize.query(`ALTER TABLE Partners ADD COLUMN ${col} ${colType};`).catch(() => {});
        }
      }
      const [uCols] = await sequelize.query("PRAGMA table_info(Users);");
      const uColNames = uCols.map(c => c.name);
      for (const [col, colType] of [['Avatar', 'TEXT'], ['Profile_Meta', 'TEXT']]) {
        if (!uColNames.includes(col)) {
          await sequelize.query(`ALTER TABLE Users ADD COLUMN ${col} ${colType};`).catch(() => {});
        }
      }
      const [cCols] = await sequelize.query("PRAGMA table_info(Clients);");
      const cColNames = cCols.map(c => c.name);
      for (const [col, colType] of [
        ['Booking_Mode', 'TEXT DEFAULT "normal"'],
        ['Nights', 'INTEGER DEFAULT 1'],
        ['Package_Type', 'TEXT'],
        ['Total_Amount', 'INTEGER DEFAULT 0']
      ]) {
        if (!cColNames.includes(col)) {
          await sequelize.query(`ALTER TABLE Clients ADD COLUMN ${col} ${colType};`).catch(() => {});
        }
      }
    }
  } catch (e) {
    console.warn('Sync notice:', e.message);
  }
  await seedFromCSV();
}

module.exports = {
  sequelize,
  initDb,
  Client,
  Property,
  Inquiry,
  Review,
  Partner,
  AuditLog,
  Ticket,
  Notification,
  PartnerMeta,
  Task,
  City,
  Pipeline,
  StatusHistory,
  ApprovalQueue,
  Role,
  Permission,
  User,
  Changelog,
  Employee,
  Job,
  Application,
  Customer,
  Payout,
  Blog,
  StayPackage
};
