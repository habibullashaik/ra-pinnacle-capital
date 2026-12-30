# Research website with register, login and admin

Run on your computer:

    pip install -r requirements.txt
    ADMIN_PASSWORD="choose-a-long-one" python app.py
    (Windows PowerShell: $env:ADMIN_PASSWORD="..."; python app.py)

Site: http://127.0.0.1:5000   Admin: http://127.0.0.1:5000/admin
Edit company details in CO at the top of app.py. Do not open site.html directly.

Hosting: start command `gunicorn app:app`. Set ADMIN_PASSWORD, SECRET_KEY, HTTPS=1 and DB_PATH
on a PERMANENT disk. Without one (for example Render free) all accounts are erased on restart.
