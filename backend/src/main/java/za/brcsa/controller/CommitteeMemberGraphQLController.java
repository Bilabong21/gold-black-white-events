package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import za.brcsa.model.CommitteeMember;
import za.brcsa.service.CommitteeMemberService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class CommitteeMemberGraphQLController {

    private final CommitteeMemberService committeeMemberService;

    public CommitteeMemberGraphQLController(CommitteeMemberService committeeMemberService) {
        this.committeeMemberService = committeeMemberService;
    }

    @QueryMapping
    public List<CommitteeMember> committeeMembers(@Argument String groupId, @Argument String status) {
        return committeeMemberService.findAll(groupId, status);
    }

    @QueryMapping
    public CommitteeMember committeeMember(@Argument String id) {
        return committeeMemberService.findById(UUID.fromString(id)).orElse(null);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator','secretary')")
    public CommitteeMember addCommitteeMember(@Argument Map<String, Object> input) {
        return committeeMemberService.create(input);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator','secretary')")
    public CommitteeMember updateCommitteeMember(@Argument String id, @Argument Map<String, Object> input) {
        return committeeMemberService.update(UUID.fromString(id), input);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public CommitteeMember approveCommitteeMember(@Argument String id) {
        return committeeMemberService.setStatus(UUID.fromString(id), "approved");
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public CommitteeMember rejectCommitteeMember(@Argument String id) {
        return committeeMemberService.setStatus(UUID.fromString(id), "rejected");
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public boolean deleteCommitteeMember(@Argument String id) {
        return committeeMemberService.delete(UUID.fromString(id));
    }
}
