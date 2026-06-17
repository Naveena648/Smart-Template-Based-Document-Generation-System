/**
 * API Test Script
 * Tests document save, retrieve, update, and PDF generation workflows
 * 
 * Usage: node controllers/api-test.js (requires NODE_ENV=development)
 */

const fetch = require('node-fetch');

const API_URL = 'http://localhost:5000/api';

// Test user credentials
const testUser = {
  email: 'test@example.com',
  password: 'Test@12345',
  name: 'Test User'
};

let authToken = null;
let userId = null;
let createdDocumentId = null;

async function log(title, data) {
  console.log('\n' + '='.repeat(50));
  console.log(title);
  console.log('='.repeat(50));
  if (typeof data === 'object') {
    console.log(JSON.stringify(data, null, 2));
  } else {
    console.log(data);
  }
}

async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` })
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json();

  return {
    status: response.status,
    ok: response.ok,
    data
  };
}

async function testAuthFlow() {
  log('1. Testing Auth Flow', 'Registering and logging in test user');

  // Try to register
  const registerRes = await request('POST', '/auth/register', {
    name: testUser.name,
    email: testUser.email,
    password: testUser.password
  });

  if (registerRes.ok) {
    log('✅ Registration successful', registerRes.data);
  } else if (registerRes.status === 409) {
    log('ℹ️ User already exists, proceeding to login', registerRes.data);
  } else {
    log('❌ Registration failed', registerRes.data);
    return false;
  }

  // Login
  const loginRes = await request('POST', '/auth/login', {
    email: testUser.email,
    password: testUser.password
  });

  if (loginRes.ok) {
    authToken = loginRes.data.token;
    userId = loginRes.data.user._id;
    log('✅ Login successful', {
      token: authToken.substring(0, 30) + '...',
      userId: userId
    });
    return true;
  } else {
    log('❌ Login failed', loginRes.data);
    return false;
  }
}

async function testDocumentCreation() {
  log('2. Testing Document Creation', 'Creating a resume document');

  const resumeData = {
    fullName: 'John Doe',
    contactInfo: {
      phone: '+1-234-567-8900',
      email: 'john@example.com',
      address: '123 Main St, City, State 12345'
    },
    careerObjective: 'Seeking a position in software development',
    education: {
      rows: [
        ['B.S. Computer Science', 'University of Example', '2021', '3.8']
      ]
    },
    technicalSkills: 'JavaScript, React, Node.js, MongoDB',
    workExperience: {
      rows: [
        ['Software Developer', 'Tech Company Inc', '2021-Present', 'Full stack development']
      ]
    },
    certifications: 'AWS Solutions Architect',
    declaration: 'I hereby declare that the above information is true.',
    signature: 'John Doe',
    date: new Date().toISOString().split('T')[0]
  };

  const createRes = await request('POST', '/documents', {
    templateType: 'resume',
    documentName: 'John_Doe_Resume',
    documentData: resumeData
  });

  if (createRes.ok) {
    createdDocumentId = createRes.data.documentId;
    log('✅ Document created successfully', {
      documentId: createdDocumentId,
      templateType: createRes.data.document.templateType
    });
    return true;
  } else {
    log('❌ Document creation failed', createRes.data);
    return false;
  }
}

async function testDocumentRetrieval() {
  log('3. Testing Document Retrieval', 'Fetching the created document');

  if (!createdDocumentId) {
    log('⚠️ No document ID available', 'Skipping retrieval test');
    return false;
  }

  const getRes = await request('GET', `/documents/${createdDocumentId}`);

  if (getRes.ok) {
    const doc = getRes.data;
    log('✅ Document retrieved successfully', {
      _id: doc._id,
      templateType: doc.templateType,
      documentName: doc.documentName,
      createdAt: doc.createdAt
    });
    return true;
  } else {
    log('❌ Document retrieval failed', getRes.data);
    return false;
  }
}

async function testDocumentList() {
  log('4. Testing Document List', 'Fetching all user documents');

  const listRes = await request('GET', '/documents');

  if (listRes.ok) {
    log('✅ Documents listed successfully', {
      count: listRes.data.count,
      documents: listRes.data.documents.map(d => ({
        _id: d._id,
        templateType: d.templateType,
        documentName: d.documentName
      }))
    });
    return true;
  } else {
    log('❌ Document list failed', listRes.data);
    return false;
  }
}

async function testDocumentUpdate() {
  log('5. Testing Document Update', 'Updating document name and content');

  if (!createdDocumentId) {
    log('⚠️ No document ID available', 'Skipping update test');
    return false;
  }

  const updateRes = await request('PUT', `/documents/${createdDocumentId}`, {
    documentName: 'John_Doe_Resume_Updated',
    documentData: {
      fullName: 'John David Doe',
      technicalSkills: 'JavaScript, React, Node.js, MongoDB, TypeScript'
    }
  });

  if (updateRes.ok) {
    log('✅ Document updated successfully', updateRes.data);
    return true;
  } else {
    log('❌ Document update failed', updateRes.data);
    return false;
  }
}

async function testPDFGeneration() {
  log('6. Testing PDF Generation', 'Generating PDF from document');

  if (!createdDocumentId) {
    log('⚠️ No document ID available', 'Skipping PDF generation test');
    return false;
  }

  try {
    const response = await fetch(
      `${API_URL}/documents/${createdDocumentId}/generate-pdf`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );

    if (response.ok) {
      const buffer = await response.buffer();
      log('✅ PDF generated successfully', {
        size: `${(buffer.length / 1024).toFixed(2)} KB`,
        contentType: response.headers['content-type']
      });
      return true;
    } else {
      const errorData = await response.json();
      log('❌ PDF generation failed', errorData);
      return false;
    }
  } catch (err) {
    log('❌ PDF generation error', err.message);
    return false;
  }
}

async function testTableEditing() {
  log('7. Testing Table Editing', 'Adding rows to education table');

  if (!createdDocumentId) {
    log('⚠️ No document ID available', 'Skipping table edit test');
    return false;
  }

  // Note: This tests the section table update endpoint
  const tableRes = await request('POST', '/documents/update', {
    documentId: createdDocumentId,
    sectionId: 'education',
    table: {
      rows: [
        ['B.S. Computer Science', 'University of Example', '2021', '3.8'],
        ['High School Diploma', 'Local High School', '2017', '4.0']
      ]
    }
  });

  if (tableRes.ok) {
    log('✅ Table updated successfully', tableRes.data);
    return true;
  } else {
    log('❌ Table update failed', tableRes.data);
    return false;
  }
}

async function testInvoice() {
  log('8. Testing Invoice Document', 'Creating an invoice document');

  const invoiceData = {
    companyInfo: {
      name: 'Acme Corporation',
      address: '456 Business Ave, City, State',
      email: 'contact@acme.com',
      phone: '+1-555-123-4567'
    },
    invoiceNumber: 'INV-2024-001',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    billTo: {
      name: 'Customer Co',
      address: '789 Client St, City, State',
      email: 'buyer@customer.com'
    },
    items: {
      rows: [
        ['Web Development Services', '10', '100.00', '10', '1100.00'],
        ['UI/UX Design', '5', '75.00', '10', '412.50']
      ]
    },
    paymentTerms: 'Net 30',
    bankDetails: 'Bank: ABC Bank, Account: 1234567890'
  };

  const invoiceRes = await request('POST', '/documents', {
    templateType: 'invoice',
    documentName: 'Invoice_2024_001',
    documentData: invoiceData
  });

  if (invoiceRes.ok) {
    log('✅ Invoice created successfully', {
      documentId: invoiceRes.data.documentId,
      templateType: 'invoice'
    });
    return true;
  } else {
    log('❌ Invoice creation failed', invoiceRes.data);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Starting API Tests...\n');

  const tests = [
    testAuthFlow,
    testDocumentCreation,
    testDocumentRetrieval,
    testDocumentList,
    testDocumentUpdate,
    testTableEditing,
    testPDFGeneration,
    testInvoice
  ];

  let passedCount = 0;
  let failedCount = 0;

  for (const test of tests) {
    try {
      const result = await test();
      if (result) passedCount++;
      else failedCount++;
    } catch (err) {
      log(`❌ Test Error: ${test.name}`, err.message);
      failedCount++;
    }
  }

  log('📊 Test Summary', `Passed: ${passedCount}, Failed: ${failedCount}`);

  process.exit(failedCount > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
