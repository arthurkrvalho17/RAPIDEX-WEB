package com.ucb.Rapidex.model.converter;

import com.ucb.Rapidex.model.AutorTipoComentario;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class AutorTipoComentarioConverter implements AttributeConverter<AutorTipoComentario, String> {
    @Override
    public String convertToDatabaseColumn(AutorTipoComentario attribute) {
        return attribute == null ? null : attribute.name();
    }
    @Override
    public AutorTipoComentario convertToEntityAttribute(String dbData) {
        return dbData == null ? null : AutorTipoComentario.valueOf(dbData);
    }
}
