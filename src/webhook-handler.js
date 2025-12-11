const logger = require('./logger');
const { dispatchToGitHub } = require('./github-dispatcher');

function validatePayload(payload) {
  const requiredFields = ['name', 'type', 'environmentName', 'time'];
  const missingFields = requiredFields.filter(field => !payload[field]);

  if (missingFields.length > 0) {
    return {
      valid: false,
      error: `Missing required fields: ${missingFields.join(', ')}`
    };
  }

  return { valid: true };
}

function transformPayload(splitPayload) {
  return {
    flag_name: splitPayload.name,
    flag_type: splitPayload.type,
    environment: splitPayload.environmentName,
    description: splitPayload.description || 'No description provided',
    editor: splitPayload.editor || 'Unknown',
    timestamp: new Date(splitPayload.time * 1000).toISOString(),
    change_number: splitPayload.changeNumber,
    link: splitPayload.link || null,
    schema_version: splitPayload.schemaVersion,
    definition: splitPayload.definition
  };
}

async function handleWebhook(req, res) {
  const payload = req.body;

  logger.info('Received webhook', {
    flag: payload.name,
    environment: payload.environmentName
  });

  const validation = validatePayload(payload);
  if (!validation.valid) {
    logger.error('Invalid payload', { error: validation.error });
    return res.status(400).json({
      error: 'Invalid payload',
      details: validation.error
    });
  }

  try {
    const transformedPayload = transformPayload(payload);

    logger.info('Dispatching to GitHub Actions', {
      flag: transformedPayload.flag_name,
      environment: transformedPayload.environment
    });

    await dispatchToGitHub(transformedPayload);

    logger.info('Successfully dispatched to GitHub Actions');

    res.status(200).json({
      message: 'Webhook processed successfully',
      dispatched: true
    });
  } catch (error) {
    logger.error('Failed to process webhook', {
      error: error.message,
      stack: error.stack
    });

    res.status(500).json({
      error: 'Failed to process webhook',
      details: error.message
    });
  }
}

module.exports = { handleWebhook };
