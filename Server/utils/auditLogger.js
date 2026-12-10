import AuditLog from '../models/AuditLog.js';

export async function recordAudit({ actor, action, targetType, targetId = '', details = '' }) {
  try {
    await AuditLog.create({
      actor: actor?._id || actor || null,
      actorName: actor?.name || 'System',
      actorRole: actor?.role || 'system',
      action,
      targetType,
      targetId: String(targetId || ''),
      details,
    });
  } catch (err) {
    // Non-blocking audit failure logging
    console.error('[AuditLog Error]:', err.message);
  }
}

export default recordAudit;

