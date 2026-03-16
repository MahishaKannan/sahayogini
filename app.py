<<<<<<< HEAD
from flask import Flask, render_template
import webbrowser
import threading
import os

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

def open_browser():
    webbrowser.open_new('http://127.0.0.1:5000/')

if __name__ == '__main__':
    # Create folders if they don't exist
    if not os.path.exists('templates'):
        os.makedirs('templates')
    if not os.path.exists('static'):
        os.makedirs('static')
    
    print("\n" + "="*50)
    print("🌸 SAHAYOGINI - Women Safety App")
    print("="*50)
    print("\n✅ App is starting...")
    print("📍 Opening in your browser...")
    print("\n✨ Features loaded:")
    print("   • 🔴 SOS Emergency Button")
    print("   • 🗺️ Interactive Safety Map")
    print("   • 🩺 Women Health Tips")
    print("   • 🛡️ Campus Safety Tips")
    print("   • 📞 Emergency Helpline Numbers")
    print("\n🌐 App will open at: http://127.0.0.1:5000")
    print("="*50 + "\n")
    
    # Open browser automatically
    threading.Timer(1.5, open_browser).start()
    
    # Run the app
=======
from flask import Flask, render_template
import webbrowser
import threading
import os

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

def open_browser():
    webbrowser.open_new('http://127.0.0.1:5000/')

if __name__ == '__main__':
    # Create folders if they don't exist
    if not os.path.exists('templates'):
        os.makedirs('templates')
    if not os.path.exists('static'):
        os.makedirs('static')
    
    print("\n" + "="*50)
    print("🌸 SAHAYOGINI - Women Safety App")
    print("="*50)
    print("\n✅ App is starting...")
    print("📍 Opening in your browser...")
    print("\n✨ Features loaded:")
    print("   • 🔴 SOS Emergency Button")
    print("   • 🗺️ Interactive Safety Map")
    print("   • 🩺 Women Health Tips")
    print("   • 🛡️ Campus Safety Tips")
    print("   • 📞 Emergency Helpline Numbers")
    print("\n🌐 App will open at: http://127.0.0.1:5000")
    print("="*50 + "\n")
    
    # Open browser automatically
    threading.Timer(1.5, open_browser).start()
    
    # Run the app
>>>>>>> 414a197e3540489eeb38dfad2b5b859317eb7302
    app.run(debug=True)