// Database API Module
// PostgreSQL API'ga to'g'ridan-to'g'ri ulash

const API_BASE = window.location.origin + '/api';

class DatabaseAPI {
  // Teacher Login/Register
  static async teacherLogin(email, password) {
    try {
      const res = await fetch(`${API_BASE}/teacher/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      return await res.json();
    } catch (err) {
      console.error('Login error:', err);
      return { error: err.message };
    }
  }

  static async teacherRegister(name, email, password) {
    try {
      const res = await fetch(`${API_BASE}/teacher/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      return await res.json();
    } catch (err) {
      console.error('Register error:', err);
      return { error: err.message };
    }
  }

  // Students
  static async getStudents(teacher_id) {
    try {
      const res = await fetch(`${API_BASE}/students/${teacher_id}`);
      return await res.json();
    } catch (err) {
      console.error('Get students error:', err);
      return { students: [] };
    }
  }

  static async addStudent(teacher_id, name) {
    try {
      const res = await fetch(`${API_BASE}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher_id, name })
      });
      return await res.json();
    } catch (err) {
      console.error('Add student error:', err);
      return { error: err.message };
    }
  }

  // Transactions (coins)
  static async addTransaction(student_id, amount, type, description) {
    try {
      const res = await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id, amount, type, description })
      });
      return await res.json();
    } catch (err) {
      console.error('Add transaction error:', err);
      return { error: err.message };
    }
  }

  static async getTransactions(student_id) {
    try {
      const res = await fetch(`${API_BASE}/transactions/${student_id}`);
      return await res.json();
    } catch (err) {
      console.error('Get transactions error:', err);
      return { transactions: [] };
    }
  }

  // Helper: Add coin to student
  static async addCoin(student_id, amount = 1, description = '') {
    return this.addTransaction(student_id, amount, 'add', description);
  }

  // Helper: Remove coin from student
  static async removeCoin(student_id, amount = 1, description = '') {
    return this.addTransaction(student_id, -amount, 'remove', description);
  }
}

// Export
window.DatabaseAPI = DatabaseAPI;
console.log('✅ Database API loaded');
