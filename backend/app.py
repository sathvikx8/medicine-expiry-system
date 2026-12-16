
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_db_connection

app = Flask(__name__)
CORS(app)


@app.route("/")
def home():
    return jsonify({
        "message": "Medicine Expiry System API is running!"
    })


# Get all medicines
@app.route("/medicines", methods=["GET"])
def get_medicines():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM medicines")
        medicines = cursor.fetchall()

        for medicine in medicines:
            medicine["expiry_date"] = medicine["expiry_date"].isoformat()

        return jsonify(medicines)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# Add a new medicine
@app.route("/medicines", methods=["POST"])
def add_medicine():
    connection = None
    cursor = None

    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "Invalid data"}), 400

        name = data.get("medicine_name", "").strip()
        category = data.get("category", "").strip()
        quantity = data.get("quantity")
        expiry_date = data.get("expiry_date")
        batch_number = data.get("batch_number", "").strip()

        if not name or not expiry_date or quantity is None:
            return jsonify({
                "error": "Medicine name, quantity and expiry date are required"
            }), 400

        quantity = int(quantity)

        if quantity < 0:
            return jsonify({
                "error": "Quantity cannot be negative"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO medicines
            (medicine_name, category, quantity, expiry_date, batch_number)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            name,
            category,
            quantity,
            expiry_date,
            batch_number
        )

        cursor.execute(query, values)
        connection.commit()

        return jsonify({
            "message": "Medicine added successfully!"
        }), 201

    except ValueError:
        return jsonify({"error": "Quantity must be a valid number"}), 400

    except Exception as e:
        if connection:
            connection.rollback()
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

@app.route("/medicines/<int:medicine_id>", methods=["PUT"])
def update_medicine(medicine_id):
    connection = None
    cursor = None

    try:
        data = request.get_json()

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            UPDATE medicines
            SET medicine_name = %s,
                category = %s,
                quantity = %s,
                expiry_date = %s,
                batch_number = %s
            WHERE id = %s
        """

        values = (
            data["medicine_name"],
            data["category"],
            int(data["quantity"]),
            data["expiry_date"],
            data.get("batch_number", ""),
            medicine_id
        )

        cursor.execute(query, values)
        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Medicine not found"}), 404

        return jsonify({"message": "Medicine updated successfully!"})

    except Exception as e:
        if connection:
            connection.rollback()
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

@app.route("/medicines/<int:medicine_id>", methods=["DELETE"])
def delete_medicine(medicine_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM medicines WHERE id = %s",
            (medicine_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Medicine not found"}), 404

        return jsonify({"message": "Medicine deleted successfully!"})

    except Exception as e:
        if connection:
            connection.rollback()
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
