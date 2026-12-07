package za.brcsa.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import za.brcsa.model.Profile;
import za.brcsa.repository.ProfileRepository;

import java.util.UUID;

/**
 * Seeds test accounts on startup so you can log in immediately.
 *
 * Admin:
 *   email:    admin@brcsa.org
 *   password: Admin1234
 *
 * Secretary:
 *   email:    secretary@brcsa.org
 *   password: Secretary123
 *
 * Both are created as 'approved' so no admin approval is needed.
 * If they already exist (by email) they are skipped.
 */
@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    CommandLineRunner seedTestAccounts(ProfileRepository profileRepo, PasswordEncoder encoder) {
        return args -> {
            seedIfMissing(profileRepo, encoder,
                    "admin@brcsa.org", "Admin1234",
                    "Super", "Admin",
                    "administrator", true);

            seedIfMissing(profileRepo, encoder,
                    "secretary@brcsa.org", "Secretary123",
                    "Test", "Secretary",
                    "secretary", false);
        };
    }

    private void seedIfMissing(ProfileRepository repo, PasswordEncoder encoder,
                               String email, String plainPassword,
                               String firstName, String lastName,
                               String role, boolean superAdmin) {
        String normalEmail = email.trim().toLowerCase();

        Profile p = repo.findByEmail(normalEmail).orElse(null);

        if (p == null) {
            p = new Profile();
            p.setUserId(UUID.randomUUID());
            p.setEmail(normalEmail);
            p.setFirstName(firstName);
            p.setLastName(lastName);
            p.setRole(role);
            p.setStatus("approved");
            p.setSuperAdmin(superAdmin);
            p.setPasswordHash(encoder.encode(plainPassword));
            repo.save(p);
            log.info("Seed: created {} ({}) with password '{}'", normalEmail, role, plainPassword);
            return;
        }

        // Account exists — force it back to a known-good, approved state
        // so the seed credentials always work, even after failed earlier runs.
        boolean changed = false;
        if (p.getPasswordHash() == null || !encoder.matches(plainPassword, p.getPasswordHash())) {
            p.setPasswordHash(encoder.encode(plainPassword));
            changed = true;
        }
        if (!"approved".equals(p.getStatus())) {
            p.setStatus("approved");
            changed = true;
        }
        if (!role.equals(p.getRole())) {
            p.setRole(role);
            changed = true;
        }
        if (superAdmin && !p.isSuperAdmin()) {
            p.setSuperAdmin(true);
            changed = true;
        }
        if (changed) {
            repo.save(p);
            log.info("Seed: reset {} to approved {} with password '{}'", normalEmail, role, plainPassword);
        } else {
            log.info("Seed: {} already exists and is up to date.", normalEmail);
        }
    }
}
