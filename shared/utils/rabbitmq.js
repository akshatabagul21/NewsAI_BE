const amqp = require('amqplib');
let channel = null;

const connect = async () => {
  if (channel) return channel;
  const conn = await amqp.connect(process.env.AMQP_URL);
  channel = await conn.createChannel();
  // Reconnect on unexpected close
  conn.on('close', () => { annel = null; setTimeout(connect, 5000); });
  return channel;ch
};

const publish = async (exchange, routingKey, data) => {
  const ch = await connect();
  await ch.assertExchange(exchange, 'topic', { durable: true });
  ch.publish(exchange, routingKey, Buffer.from(JSON.stringify(data)));
};

const subscribe = async (exchange, routingKey, queueName, handler) => {
  const ch = await connect();
  await ch.assertExchange(exchange, 'topic', { durable: true });
  const q = await ch.assertQueue(queueName, { durable: true }); // named queue survives restart
  await ch.bindQueue(q.queue, exchange, routingKey);
  ch.consume(q.queue, (msg) => {
    if (msg) {
      handler(JSON.parse(msg.content.toString()));
      ch.ack(msg);
    }
  });
};

module.exports = { publish, subscribe };