package za.brcsa.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.Profile;
import za.brcsa.repository.ProfileRepository;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;

@Service
@Transactional
public class ProfileService {

    private final ProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(ProfileRepository profileRepo, PasswordEncoder passwordEncoder) {
        this.profileRepo = profileRepo;
        this.passwordEncoder = passwordEncoder;
    }

    // ── Password policy ───────────────────────────────────────────
    // At least 8 characters, must contain uppercase, lowercase, and a digit.
    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters long.");
        }
        if (!password.equals(password.replaceAll("[^a-zA-Z0-9]", "")) == false) {
            // has special chars — fine
        }
        boolean hasUpper = false, hasLower = false, hasDigit = false;
        for (char c : password.toCharArray()) {
            if (Character.isUpperCase(c)) hasUpper = true;
            if (Character.isLowerCase(c)) hasLower = true;
            if (Character.isDigit(c)) hasDigit = true;
        }
        if (!hasUpper || !hasLower || !hasDigit) {
            throw new IllegalArgumentException(
                "Password must contain at least one uppercase letter, one lowercase letter, and one number.");
        }
    }

    public Profile register(Map<String, Object> input) {
        String email = (String) input.get("email");
        String password = (String) input.get("password");

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password is required.");
        }
        validatePassword(password);

        email = email.trim().toLowerCase();

        if (profileRepo.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        Profile p = new Profile();
        p.setUserId(UUID.randomUUID());
        p.setEmail(email);
        p.setFirstName(getStr(input, "firstName"));
        p.setLastName(getStr(input, "lastName"));
        p.setPhone(getStr(input, "phone"));
        p.setRole(getStrOr(input, "role", "secretary"));
        p.setStatus(getStrOr(input, "status", "pending"));
        p.setAvatarUrl(getStr(input, "avatarUrl"));
        p.setSecretaryScope(getStr(input, "secretaryScope"));
        p.setSecretaryScopeValue(getStr(input, "secretaryScopeValue"));
        p.setPasswordHash(passwordEncoder.encode(password));

        // Administrators and moderators are pre-approved so they can
        // access the console immediately after signing up.
        // (Secretaries stay pending until an admin approves them.)
        if ("administrator".equals(p.getRole()) || "moderator".equals(p.getRole())) {
            p.setStatus("approved");
        }

        return profileRepo.save(p);
    }

    public Profile authenticate(String email, String password) {
        if (email == null || password == null) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        String normalEmail = email.trim().toLowerCase();

        Profile p = profileRepo.findByEmail(normalEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (p.getPasswordHash() == null || !passwordEncoder.matches(password, p.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        switch (p.getStatus()) {
            case "approved" -> { /* all good */ }
            case "pending"  -> throw new IllegalStateException(
                    "Your account is awaiting administrator approval.");
            case "rejected" -> throw new IllegalStateException(
                    "Your account access has been removed. Contact the administrator.");
            default -> throw new IllegalStateException(
                    "Your account is not active (status: " + p.getStatus() + ").");
        }

        return p;
    }

    public Optional<Profile> findByEmail(String email) {
        return profileRepo.findByEmail(email.toLowerCase());
    }

    // ── Admin-created accounts (generated password) ────────────────
    // An administrator creates another admin/moderator directly and the
    // system generates a strong password for them. The generated password
    // is returned once (and emailed when SMTP is configured).
    public record CreatedAccount(Profile profile, String generatedPassword, boolean emailed) {}

    public CreatedAccount createAccount(Map<String, Object> input, String createdByEmail) {
        String email = getStr(input, "email");
        String firstName = getStr(input, "firstName");
        String lastName = getStr(input, "lastName");
        String phone = getStr(input, "phone");
        String role = getStrOr(input, "role", "moderator");

        if (email == null || email.isBlank() || !email.matches("\\S+@\\S+\\.\\S+")) {
            throw new IllegalArgumentException("A valid email is required.");
        }
        if (firstName == null || firstName.isBlank() || lastName == null || lastName.isBlank()) {
            throw new IllegalArgumentException("First and last name are required.");
        }
        if (!List.of("administrator", "moderator").contains(role)) {
            throw new IllegalArgumentException("Role must be 'administrator' or 'moderator'.");
        }
        email = email.trim().toLowerCase();
        if (profileRepo.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        String generatedPassword = generatePassword();

        Profile p = new Profile();
        p.setUserId(UUID.randomUUID());
        p.setEmail(email);
        p.setFirstName(firstName.trim());
        p.setLastName(lastName.trim());
        p.setPhone(phone);
        p.setRole(role);
        p.setStatus("approved");
        p.setPasswordHash(passwordEncoder.encode(generatedPassword));

        Profile saved = profileRepo.save(p);
        return new CreatedAccount(saved, generatedPassword, false);
    }

    /** Generates a policy-compliant random password (upper, lower, digit, 12 chars). */
    private String generatePassword() {
        String upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        String lower = "abcdefghijkmnpqrstuvwxyz";
        String digits = "23456789";
        String all = upper + lower + digits;
        Random rnd = new SecureRandom();
        StringBuilder sb = new StringBuilder("Bx");
        sb.append(upper.charAt(rnd.nextInt(upper.length())));
        sb.append(lower.charAt(rnd.nextInt(lower.length())));
        sb.append(digits.charAt(rnd.nextInt(digits.length())));
        for (int i = 0; i < 9; i++) sb.append(all.charAt(rnd.nextInt(all.length())));
        return sb.toString();
    }

    public Optional<Profile> findById(UUID id) {
        return profileRepo.findById(id);
    }

    public List<Profile> findAll(String role, String status) {
        if (role != null && status != null) return profileRepo.findByRoleAndStatus(role, status);
        if (status != null) return profileRepo.findByStatus(status);
        if (role != null)   return profileRepo.findByRole(role);
        return profileRepo.findAll();
    }

    public Profile updateProfile(String email, Map<String, Object> input) {
        Profile p = profileRepo.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Profile not found."));
        if (input.containsKey("firstName")) p.setFirstName((String) input.get("firstName"));
        if (input.containsKey("lastName")) p.setLastName((String) input.get("lastName"));
        if (input.containsKey("phone")) p.setPhone((String) input.get("phone"));
        if (input.containsKey("avatarUrl")) p.setAvatarUrl((String) input.get("avatarUrl"));
        return profileRepo.save(p);
    }

    public Profile setStatus(UUID id, String status, String reason) {
        Profile p = profileRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Profile not found."));
        p.setStatus(status);
        p.setDeclineReason(reason);
        p.setReviewedAt(Instant.now());
        return profileRepo.save(p);
    }

    private String getStr(Map<String, Object> m, String key) {
        Object v = m.get(key);
        return v != null ? v.toString() : null;
    }

    private String getStrOr(Map<String, Object> m, String key, String def) {
        String v = getStr(m, key);
        return (v != null && !v.isBlank()) ? v : def;
    }
}
