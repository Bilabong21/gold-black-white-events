package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import za.brcsa.model.Complaint;
import za.brcsa.service.ComplaintService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class ComplaintGraphQLController {

    private final ComplaintService complaintService;

    public ComplaintGraphQLController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @QueryMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public List<Complaint> complaints(@Argument String status) {
        return complaintService.findAll(status);
    }

    @QueryMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public Complaint complaint(@Argument String id) {
        return complaintService.findById(UUID.fromString(id)).orElse(null);
    }

    @MutationMapping
    public Complaint submitComplaint(@Argument Map<String, Object> input) {
        return complaintService.create(input);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public Complaint updateComplaintStatus(@Argument String id, @Argument String status) {
        return complaintService.updateStatus(UUID.fromString(id), status);
    }
}
