import json
import pika

from app.database.connections import RABBITMQ_URL


def publish_alert(alert_data):

    connection = None

    try:
        parameters = pika.URLParameters(RABBITMQ_URL)

        connection = pika.BlockingConnection(parameters)

        channel = connection.channel()

        channel.queue_declare(
            queue="service_alerts",
            durable=True
        )

        channel.basic_publish(
            exchange="",
            routing_key="service_alerts",
            body=json.dumps(alert_data),
            properties=pika.BasicProperties(
                delivery_mode=2
            )
        )

        return True

    except Exception as error:

        print("RabbitMQ publishing error:", error)

        return False

    finally:

        if connection and connection.is_open:
            connection.close()