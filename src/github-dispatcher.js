const { Octokit } = require('@octokit/rest');
const logger = require('./logger');

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

async function dispatchToGitHub(payload) {
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;

  if (!owner || !repo) {
    throw new Error('GITHUB_OWNER and GITHUB_REPO must be set in environment variables');
  }

  if (!process.env.GITHUB_TOKEN) {
    throw new Error('GITHUB_TOKEN must be set in environment variables');
  }

  try {
    logger.info('Sending repository_dispatch to GitHub', {
      owner,
      repo,
      event_type: 'feature-flag-changed'
    });

    const response = await octokit.repos.createDispatchEvent({
      owner,
      repo,
      event_type: 'feature-flag-changed',
      client_payload: payload
    });

    logger.info('GitHub API response', {
      status: response.status,
      statusText: response.status === 204 ? 'No Content (Success)' : 'Unknown'
    });

    return response;
  } catch (error) {
    logger.error('GitHub API error', {
      message: error.message,
      status: error.status,
      response: error.response?.data
    });

    if (error.status === 401) {
      throw new Error('GitHub authentication failed. Check your GITHUB_TOKEN.');
    } else if (error.status === 404) {
      throw new Error(`Repository ${owner}/${repo} not found. Check GITHUB_OWNER and GITHUB_REPO.`);
    }

    throw error;
  }
}

module.exports = { dispatchToGitHub };
