package za.brcsa.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends transactional email (synod complaint notifications, new-account
 * credentials). Fails soft: if SMTP is not configured the message is only
 * logged so core flows (complaint submission, account creation) never break.
 */
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final JavaMailSender mailSender;
    private final String from;
    private final String synodEmail;
    private final boolean configured;

    public MailService(ObjectProvider<JavaMailSender> mailSenderProvider,
                       @Value("${app.mail.from:noreply@brcsa.org.za}") String from,
                       @Value("${app.mail.synod-email:}") String synodEmail,
                       @Value("${spring.mail.host:}") String smtpHost) {
        this.mailSender = smtpHost != null && !smtpHost.isBlank() ? mailSenderProvider.getIfAvailable() : null;
        this.from = from;
        this.synodEmail = synodEmail;
        this.configured = this.mailSender != null;
    }

    /** True when a real SMTP server is configured. */
    public boolean isConfigured() {
        return configured;
    }

    /** Notifies the synod of a newly submitted complaint. */
    public void sendComplaintNotification(String branchName, String fullName, String email,
                                          String phone, String subject, String category, String message) {
        String body = String.format(
                "A new complaint was submitted through the BRCSA website.%n%n" +
                "Branch:    %s%n" +
                "Name:      %s%n" +
                "Email:     %s%n" +
                "Phone:     %s%n" +
                "Category:  %s%n%n" +
                "Subject:   %s%n%n" +
                "Message:%n%s%n%n" +
                "This is an automated message from the BRCSA system.",
                branchName != null ? branchName : "(not branch-specific)",
                fullName, email, phone != null ? phone : "-",
                category != null ? category : "-",
                subject, message);

        send(synodEmail, "[BRCSA] New complaint: " + subject, body);
    }

    /** Emails newly generated login credentials to a created admin/moderator. */
    public void sendAccountCredentials(String name, String email, String role, String generatedPassword) {
        String body = String.format(
                "Hello %s,%n%n" +
                "An account was created for you on the BRCSA admin console.%n" +
                "Role: %s%n%n" +
                "Email:    %s%n" +
                "Password: %s%n%n" +
                "Please sign in and change your password.%n%n" +
                "This is an automated message from the BRCSA system.",
                name, role, email, generatedPassword);
        send(email, "[BRCSA] Your admin console credentials", body);
    }

    private void send(String to, String subject, String body) {
        if (to == null || to.isBlank()) {
            log.warn("Mail not sent (no recipient configured). Subject: {}", subject);
            return;
        }
        if (!configured || mailSender == null) {
            log.info("SMTP not configured — mail not sent to {}. Subject: {}{}Body: {}", to, subject, System.lineSeparator(), body);
            return;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            log.info("Mail sent to {} (subject: {})", to, subject);
        } catch (Exception e) {
            log.error("Failed to send mail to {}: {}", to, e.getMessage());
        }
    }
}
