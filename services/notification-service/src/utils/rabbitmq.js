// services/news-service/src/utils/rabbitmq.js
const amqp = require('amqplib');

let channel = null;

const connect = async () => {
  if (channel) return channel;

  const conn = await amqp.connect(process.env.AMQP_URL);
  channel = await conn.createChannel();
  console.log('RabbitMQ connected ✓');

  // If connection drops, clear channel and retry after 5 sec
  conn.on('close', () => {
    console.warn('RabbitMQ connection closed. Retrying in 5s...');
    channel = null;
    setTimeout(connect, 5000);
  });

  conn.on('error', (err) => {
    console.error('RabbitMQ error:', err.message);
    channel = null;
  });

  return channel;
};

// publish — news-service uses this to fire events
// exchange: 'news.events'
// routingKey: 'news.new.tech' / 'news.new.bollywood' etc.
// data: any JS object — gets serialized to JSON
const publish = async (exchange, routingKey, data) => {
  try {
    const ch = await connect();
    await ch.assertExchange(exchange, 'topic', { durable: true });
    ch.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(data)),
      { persistent: true }   // message survives RabbitMQ restart
    );
    console.log(`[RabbitMQ] Published → ${routingKey}`, data);
  } catch (err) {
    console.error('[RabbitMQ] Publish error:', err.message);
  }
};

// subscribe — notification-service uses this to receive events
// queueName: named so messages are held even if service is offline
// handler: function that receives the parsed JS object
const subscribe = async (exchange, routingKey, queueName, handler) => {
  try {
    const ch = await connect();
    await ch.assertExchange(exchange, 'topic', { durable: true });

    // durable: true = queue survives service restart
    const q = await ch.assertQueue(queueName, { durable: true });
    await ch.bindQueue(q.queue, exchange, routingKey);

    ch.consume(q.queue, (msg) => {
      if (msg) {
        const data = JSON.parse(msg.content.toString());
        handler(data);
        ch.ack(msg);   // tell RabbitMQ "I processed this, remove it"
      }
    });

    console.log(`[RabbitMQ] Subscribed to ${exchange} → ${routingKey} (queue: ${queueName})`);
  } catch (err) {
    console.error('[RabbitMQ] Subscribe error:', err.message);
  }
};

module.exports = { publish, subscribe };