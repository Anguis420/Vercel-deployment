const fs = require('fs');
const path = require('path');

class ErrorLogger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  log(error, req = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      request: req ? {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body,
        user: req.user ? req.user._id : null
      } : null
    };

    const logFile = path.join(this.logDir, `error-${new Date().toISOString().split('T')[0]}.log`);
    
    try {
      fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
    } catch (writeError) {
      console.error('Failed to write to log file:', writeError);
    }

    // Also log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', logEntry);
    }
  }

  getLogs(date = null) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const logFile = path.join(this.logDir, `error-${targetDate}.log`);
    
    try {
      if (fs.existsSync(logFile)) {
        const content = fs.readFileSync(logFile, 'utf8');
        return content.split('\n')
          .filter(line => line.trim())
          .map(line => JSON.parse(line));
      }
      return [];
    } catch (error) {
      console.error('Failed to read log file:', error);
      return [];
    }
  }
}

module.exports = new ErrorLogger();
