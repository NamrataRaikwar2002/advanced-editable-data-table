const firstNames = ['Alice', 'Bob', 'Carol', 'David', 'Eva', 'Frank', 'Grace', 'Henry', 'Iris', 'Jack'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore'];
const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Design', 'Product', 'Legal'];
const roles = ['Manager', 'Engineer', 'Analyst', 'Designer', 'Director', 'Coordinator', 'Specialist', 'Lead'];

export const generateData = (count = 10000) =>
  Array.from({ length: count }, (_, i) => {
    const first = firstNames[i % firstNames.length];
    const last = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
    return {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@company.com`,
      department: departments[i % departments.length],
      role: roles[i % roles.length],
      salary: Math.floor(50000 + Math.random() * 100000),
      age: Math.floor(22 + Math.random() * 40),
    };
  });

export const COLUMNS = [
  { key: 'id', label: 'ID', type: 'number', width: 70, editable: false },
  { key: 'name', label: 'Name', type: 'text', width: 160, editable: true },
  { key: 'email', label: 'Email', type: 'text', width: 220, editable: true },
  { key: 'department', label: 'Department', type: 'text', width: 140, editable: true },
  { key: 'role', label: 'Role', type: 'text', width: 130, editable: true },
  { key: 'salary', label: 'Salary ($)', type: 'number', width: 120, editable: true },
  { key: 'age', label: 'Age', type: 'number', width: 80, editable: true },
];
