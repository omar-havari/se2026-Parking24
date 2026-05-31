# Deployment Guide
## ParkHub — Parking Management System

---

## Prerequisites

| Requirement | Version |
|---|---|
| PHP | 8.0 or higher |
| MySQL | 8.0 or higher |
| Apache | 2.4 or higher |
| cURL extension | Enabled in php.ini |

The easiest local setup is **XAMPP** (Windows/Mac/Linux), which bundles all of the above.

---

## Local Deployment (XAMPP)

### Step 1 — Copy the project
Place the project folder inside XAMPP's web root:
```
C:\xampp\htdocs\se2026-Parking24\
```

### Step 2 — Set up the database
1. Start XAMPP and make sure **Apache** and **MySQL** are running
2. Open **phpMyAdmin** at `http://localhost/phpmyadmin`
3. Click **Import** and upload `setup.sql`
4. This creates the `parking24` database with all 3 tables and 50 spaces

### Step 3 — Configure credentials
1. Copy the template:
   ```
   cp config.example.php config.php
   ```
2. Edit `config.php` with your actual values:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'parking24');
   define('DB_USER', 'root');
   define('DB_PASS', '');                        // XAMPP default is empty
   define('ANTHROPIC_API_KEY', 'sk-ant-...');    // from console.anthropic.com
   define('PAYPAL_ME', 'https://paypal.me/...');  // your PayPal.me link
   ```

### Step 4 — Open the app
Navigate to:
```
http://localhost/se2026-Parking24/
```

---

## Production Deployment

### Step 1 — Upload files
Upload all project files to your web host via FTP or Git, **excluding** `config.php` (it contains secrets).

### Step 2 — Create the database
Run `setup.sql` on your production MySQL server using phpMyAdmin or a MySQL client:
```bash
mysql -u youruser -p yourdbname < setup.sql
```

### Step 3 — Configure credentials
Create `config.php` directly on the server with production values (do not commit this file).

### Step 4 — Enable cURL (if needed)
In `php.ini`, make sure this line is uncommented:
```
extension=curl
```
Then restart Apache.

### Step 5 — HTTPS
If deploying to a public server, use HTTPS. Remove these lines from `chatbot.php` (they disable SSL verification — only needed for XAMPP localhost):
```php
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
```

---

## Environment Variables (optional)
Instead of hardcoding values in `config.php`, you can use a `.env` file with a library like `vlucas/phpdotenv`. The `.gitignore` already excludes `.env` files.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank page / 500 error | Check Apache error log; verify `config.php` exists |
| "Connection failed" JSON | Wrong DB credentials in `config.php` |
| Chat returns "API error" | Check `ANTHROPIC_API_KEY` in `config.php` |
| PayPal button missing | Check `PAYPAL_ME` value in `config.php` |
| Grid shows 0 spaces | Run `setup.sql` to seed the `spaces` table |
