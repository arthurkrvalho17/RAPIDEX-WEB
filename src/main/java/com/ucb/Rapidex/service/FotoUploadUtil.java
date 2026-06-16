package com.ucb.Rapidex.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

final class FotoUploadUtil {

    static final long MAX_FOTO_BYTES = 5L * 1024 * 1024;

    private FotoUploadUtil() {}

    static String validarEDeterminarExtensao(MultipartFile file) throws IOException {
        if (file.getSize() > MAX_FOTO_BYTES) {
            throw new IllegalArgumentException("Arquivo deve ter no máximo 5 MB");
        }
        byte[] header = new byte[8];
        try (var in = file.getInputStream()) {
            if (in.read(header) < 8) throw new IllegalArgumentException("Arquivo inválido");
        }
        if (isJpeg(header)) return ".jpg";
        if (isPng(header)) return ".png";
        throw new IllegalArgumentException("Apenas arquivos JPG e PNG são permitidos");
    }

    private static boolean isJpeg(byte[] h) {
        return h[0] == (byte) 0xFF && h[1] == (byte) 0xD8 && h[2] == (byte) 0xFF;
    }

    private static boolean isPng(byte[] h) {
        return h[0] == (byte) 0x89 && h[1] == 0x50 && h[2] == 0x4E && h[3] == 0x47
                && h[4] == 0x0D && h[5] == 0x0A && h[6] == 0x1A && h[7] == 0x0A;
    }
}
