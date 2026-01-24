module.exports = {
  apps: [{
    name: 'ecommercekam',
    script: './server.js',
    
    // Instances
    instances: 1,
    exec_mode: 'cluster',
    
    // Environment variables
    env: {
      NODE_ENV: 'development',
      PORT: 10000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 10000
    },
    
    // Logging
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    
    // Advanced features
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'public/uploads'],
    max_memory_restart: '1G',
    
    // Restart configuration
    autorestart: true,
    max_restarts: 10,
    min_uptime: '10s',
    
    // Graceful shutdown
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 3000
  }]
};

