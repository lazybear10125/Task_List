package com.tasktodo.backend.mapper;

import com.tasktodo.backend.dto.tag.TagDto;
import com.tasktodo.backend.entity.TagEntity;
import org.springframework.stereotype.Component;

@Component
public class TagMapper {

  public TagDto toDto(TagEntity entity) {
    return new TagDto(
        entity.getId(),
        entity.getName(),
        entity.getColor(),
        entity.getVersion(),
        entity.getCreatedAt(),
        entity.getUpdatedAt()
    );
  }
}
