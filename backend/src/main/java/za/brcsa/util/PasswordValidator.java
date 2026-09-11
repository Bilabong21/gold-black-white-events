package za.brcsa.util;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

public class PasswordValidator {
    private static final int MIN_LENGTH = 12;
    private static final Pattern UPPER = Pattern.compile(".*[A-Z].*");
    private static final Pattern LOWER = Pattern.compile(".*[a-z].*");
    private static final Pattern DIGIT = Pattern.compile(".*\\d.*");
    private static final Pattern SPECIAL = Pattern.compile(".*[^A-Za-z0-9].*");
    private static final Pattern WHITESPACE = Pattern.compile(".*\\s.*");

    public static List<String> validate(String password) {
        List<String> errors = new ArrayList<>();
        if (password == null) {
            errors.add("Password is required.");
            return errors;
        }

        if (WHITESPACE.matcher(password).matches()) {
            errors.add("Password must not contain whitespace characters.");
        }

        if (password.length() < MIN_LENGTH) {
            errors.add("Password must be at least " + MIN_LENGTH + " characters long.");
        }

        if (!UPPER.matcher(password).matches()) {
            errors.add("Password must include at least one uppercase letter (A-Z).");
        }

        if (!LOWER.matcher(password).matches()) {
            errors.add("Password must include at least one lowercase letter (a-z).");
        }

        if (!DIGIT.matcher(password).matches()) {
            errors.add("Password must include at least one number (0-9).");
        }

        if (!SPECIAL.matcher(password).matches()) {
            errors.add("Password must include at least one special character (e.g. !@#$%^&*). ");
        }

        return errors;
    }

    public static PasswordPolicy policy() {
        PasswordPolicy p = new PasswordPolicy();
        p.minLength = MIN_LENGTH;
        p.allowWhitespace = false;
        p.requireUppercase = true;
        p.requireLowercase = true;
        p.requireNumber = true;
        p.requireSpecial = true;
        return p;
    }

    public static class PasswordPolicy {
        public int minLength;
        public boolean allowWhitespace;
        public boolean requireUppercase;
        public boolean requireLowercase;
        public boolean requireNumber;
        public boolean requireSpecial;
    }
}
