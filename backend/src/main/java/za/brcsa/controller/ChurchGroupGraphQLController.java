package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import za.brcsa.model.ChurchGroup;
import za.brcsa.service.ChurchGroupService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class ChurchGroupGraphQLController {

    private final ChurchGroupService churchGroupService;

    public ChurchGroupGraphQLController(ChurchGroupService churchGroupService) {
        this.churchGroupService = churchGroupService;
    }

    @QueryMapping
    public List<ChurchGroup> churchGroups() {
        return churchGroupService.findAll();
    }

    @QueryMapping
    public ChurchGroup churchGroup(@Argument String id) {
        return churchGroupService.findById(UUID.fromString(id)).orElse(null);
    }

    @QueryMapping
    public ChurchGroup churchGroupBySlug(@Argument String slug) {
        return churchGroupService.findBySlug(slug).orElse(null);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public ChurchGroup createChurchGroup(@Argument Map<String, Object> input) {
        return churchGroupService.create(input);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public ChurchGroup updateChurchGroup(@Argument String id, @Argument Map<String, Object> input) {
        return churchGroupService.update(UUID.fromString(id), input);
    }

    @MutationMapping
    @PreAuthorize("hasAuthority('administrator')")
    public boolean deleteChurchGroup(@Argument String id) {
        return churchGroupService.delete(UUID.fromString(id));
    }
}
