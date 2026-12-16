
from database import get_db_connection

try:
    connection = get_db_connection()

    print("MySQL Connected Successfully!")

    cursor = connection.cursor()
    cursor.execute("SELECT * FROM medicines")

    records = cursor.fetchall()

    print("Medicine Records:")

    for record in records:
        print(record)

    cursor.close()
    connection.close()

except Exception as e:
    print("Database Connection Failed:", e)
