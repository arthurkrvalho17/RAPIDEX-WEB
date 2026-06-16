package com.ucb.Rapidex.model.converter;

import com.ucb.Rapidex.model.TipoChavePix;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TipoChavePixConverter implements AttributeConverter<TipoChavePix, String> {

    @Override
    public String convertToDatabaseColumn(TipoChavePix attribute) {
        return attribute == null ? null : attribute.name().toLowerCase();
    }

    @Override
    public TipoChavePix convertToEntityAttribute(String dbData) {
        return dbData == null ? null : TipoChavePix.valueOf(dbData.toUpperCase());
    }
}
