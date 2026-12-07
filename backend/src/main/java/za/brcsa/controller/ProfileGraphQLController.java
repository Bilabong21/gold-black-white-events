package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import za.brcsa.model.Profile;
import za.brcsa.service.MailService;
import za.brcsa.service.ProfileService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class ProfileGraphQLController {

    private final ProfileService profileService;
    private final MailService mailService;

    public ProfileGraphQLController(ProfileService profileService, MailService mailService) {
        this.profileService = profileService;
        this.mailService = mailService;
    }

    @QueryMapping
    public Profile me(Authentication auth) {
        if (auth == null) return null;
        return profileService.findByEmail(auth.getName()).orElse(null);
    }

    @QueryMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public List<Profile> profiles(@Argument String role, @Argument String status) {
        return profileService.findAll(role, status);
    }

    @QueryMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public Profile profile(@Argument String id) {
        return profileService.findById(UUID.fromString(id)).orElse(null);
    }

    @MutationMapping
    @PreAuthorize("isAuthenticated()")
    public Profile updateProfile(@Argument Map<String, Object> input, Authentication auth) {
        return profileService.updateProfile(auth.getName(), input);
    }

    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public Profile approveProfile(@Argument String id) {
        return profileService.setStatus(UUID.fromString(id), "approved", null);
    }

    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public Profile rejectProfile(@Argument String id, @Argument String reason) {
        return profileService.setStatus(UUID.fromString(id), "rejected", reason);
    }

    /**
     * An administrator creates another admin/moderator. The system generates
     * the password, returns it once, and emails the credentials when SMTP
     * is configured.
     */
    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public ProfileService.CreatedAccount createAccount(@Argument Map<String, Object> input, Authentication auth) {
        ProfileService.CreatedAccount created = profileService.createAccount(input, auth.getName());
        boolean emailed = false;
        if (mailService.isConfigured()) {
            try {
                Profile p = created.profile();
                mailService.sendAccountCredentials(
                        p.getFirstName() + " " + p.getLastName(),
                        p.getEmail(), p.getRole(), created.generatedPassword());
                emailed = true;
            } catch (Exception ignored) {
                // credentials are still shown to the creating admin
            }
        }
        return new ProfileService.CreatedAccount(created.profile(), created.generatedPassword(), emailed);
    }
}
