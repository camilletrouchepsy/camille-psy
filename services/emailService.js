const { Resend } = require('resend');

// Initialiser Resend avec la clé API
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Email de confirmation de rendez-vous pour le client
async function sendBookingConfirmation(booking, slot) {
  if (!resend) {
    console.log('⚠️ Resend non configuré - Email non envoyé');
    return { success: false, error: 'Resend non configuré' };
  }

  try {
    const formattedDate = new Date(slot.date + 'T12:00:00').toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2d5f6d; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .appointment-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; padding: 10px 0; border-bottom: 1px solid #eee; }
          .detail-label { font-weight: bold; width: 150px; color: #2d5f6d; }
          .button { display: inline-block; background: #d4a574; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Rendez-vous confirmé</h1>
          </div>
          <div class="content">
            <p>Bonjour ${booking.client_name},</p>
            <p>Votre rendez-vous a été confirmé avec succès !</p>
            
            <div class="appointment-details">
              <h2 style="color: #2d5f6d; margin-top: 0;">📅 Détails du rendez-vous</h2>
              <div class="detail-row">
                <div class="detail-label">Date :</div>
                <div>${formattedDate}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Heure :</div>
                <div>${slot.time}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Avec :</div>
                <div>Cabinet de Psychologie Trouche</div>
              </div>
            </div>

            <p><strong>📍 Adresse du cabinet :</strong><br>
            [Votre adresse complète]<br>
            Saintes, France</p>

            <p><strong>📞 Contact :</strong><br>
            Téléphone : 01 23 45 67 89<br>
            Email : contact@camille-trouche-psy.fr</p>

            <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p style="margin: 0;"><strong>⚠️ Important :</strong> En cas d'empêchement, merci de prévenir au moins 48h à l'avance.</p>
            </div>

            <p>Si vous avez des questions, n'hésitez pas à me contacter.</p>

            <p>À très bientôt,<br>
            <strong>Cabinet Trouche Psy</strong></p>
          </div>
          <div class="footer">
            <p>Cet email a été envoyé automatiquement suite à votre réservation sur camille-trouche-psy.fr</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Cabinet Trouche Psy <noreply@camille-trouche-psy.fr>',
      to: [booking.client_email],
      subject: `Confirmation de rendez-vous - ${formattedDate} à ${slot.time}`,
      html: emailHtml
    });

    if (error) {
      console.error('❌ Erreur envoi email:', error);
      return { success: false, error };
    }

    console.log('✅ Email envoyé:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Erreur envoi email:', error);
    return { success: false, error: error.message };
  }
}

// Email de notification pour l'admin
async function sendAdminNotification(booking, slot) {
  if (!resend || !process.env.ADMIN_EMAIL) {
    console.log('⚠️ Email admin non configuré');
    return { success: false };
  }

  try {
    const formattedDate = new Date(slot.date + 'T12:00:00').toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const typeLabels = {
      'individuel': '👤 Consultation individuelle',
      'couple': '💑 Thérapie de couple',
      'famille': '👨‍👩‍👧‍👦 Thérapie familiale',
      'groupe': '👥 Thérapie de groupe',
      'parcours_psy': '💚 Parcours PSY (remboursement)',
      'distanciel': '💻 Consultation en distanciel (visio)'
    };
    const typeLabel = typeLabels[booking.consultation_type] || '👤 Consultation individuelle';

    // Vérifier si c'est une consultation visio avec lien
    const isVideoConsultation = booking.consultation_type === 'distanciel';
    const hasVideoLink = booking.daily_room_url;

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2d5f6d; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; }
          .client-info { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .video-link { background: #10b981; color: white; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0; }
          .video-link a { color: white; text-decoration: none; font-weight: bold; font-size: 16px; }
          .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🔔 Nouvelle réservation</h2>
          </div>
          <div class="content">
            <p><strong>Un nouveau rendez-vous a été réservé !</strong></p>
            
            <div class="client-info">
              <h3>📅 Rendez-vous</h3>
              <p><strong>Date :</strong> ${formattedDate}<br>
              <strong>Heure :</strong> ${slot.time}<br>
              <strong>Type :</strong> ${typeLabel}</p>
              
              <h3>👤 Client</h3>
              <p><strong>Nom :</strong> ${booking.client_name}<br>
              <strong>Email :</strong> ${booking.client_email}<br>
              <strong>Téléphone :</strong> ${booking.client_phone}</p>
              
              ${booking.message ? `<h3>💬 Message</h3><p>${booking.message}</p>` : ''}
            </div>
            
            ${isVideoConsultation && hasVideoLink ? `
              <div class="video-link">
                <p style="margin: 0 0 10px 0;">🎥 <strong>Lien de visioconférence</strong></p>
                <a href="${booking.daily_room_url}" target="_blank">Rejoindre la consultation</a>
              </div>
            ` : ''}
            
            ${isVideoConsultation && !hasVideoLink ? `
              <div class="warning">
                <p><strong>⚠️ Consultation en visio</strong></p>
                <p>Le lien de visioconférence sera généré après configuration du système Daily.co</p>
              </div>
            ` : ''}
            
            <p><a href="${process.env.SITE_URL || 'http://localhost:3000'}/admin/dashboard" style="display: inline-block; background: #d4a574; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Voir le dashboard</a></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Cabinet Trouche Psy <noreply@camille-trouche-psy.fr>',
      to: [process.env.ADMIN_EMAIL],
      subject: `🔔 Nouvelle réservation - ${formattedDate} à ${slot.time}`,
      html: emailHtml
    });

    if (error) {
      console.error('❌ Erreur envoi email admin:', error);
      return { success: false, error };
    }

    console.log('✅ Email admin envoyé:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Erreur envoi email admin:', error);
    return { success: false, error: error.message };
  }
}

// Email de rappel 24h avant (à appeler via un cron job)
async function sendReminderEmail(booking, slot) {
  if (!resend) {
    return { success: false };
  }

  try {
    const formattedDate = new Date(slot.date + 'T12:00:00').toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #d4a574; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Rappel de rendez-vous</h1>
          </div>
          <div class="content">
            <p>Bonjour ${booking.client_name},</p>
            <p>Je vous rappelle que vous avez rendez-vous <strong>demain</strong> :</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="font-size: 18px; margin: 0;">
                📅 <strong>${formattedDate}</strong><br>
                🕐 <strong>${slot.time}</strong>
              </p>
            </div>

            <p>📍 <strong>Adresse :</strong> [Votre adresse]</p>

            <p>À demain !<br>
            Cabinet Trouche Psy</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Cabinet Trouche Psy <noreply@camille-trouche-psy.fr>',
      to: [booking.client_email],
      subject: `⏰ Rappel - Rendez-vous demain à ${slot.time}`,
      html: emailHtml
    });

    if (error) {
      console.error('❌ Erreur envoi rappel:', error);
      return { success: false, error };
    }

    console.log('✅ Rappel envoyé:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Erreur envoi rappel:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendBookingConfirmation,
  sendAdminNotification,
  sendReminderEmail
};
