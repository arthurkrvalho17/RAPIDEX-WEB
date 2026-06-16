package com.ucb.Rapidex.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.UUID;

@Component
@ConditionalOnProperty(name = "abacatepay.mock", havingValue = "true")
public class AbacatePayClientMock implements AbacatePayGateway {

    private static final Logger log = LoggerFactory.getLogger(AbacatePayClientMock.class);
    private static final int QR_SIZE = 240;

    @Override
    public PixCharge criarCobrancaPix(BigDecimal valor, String externalId, String descricao) {
        String mockId = "mock-" + externalId;
        String fakeBrCode = gerarFakeBrCode(externalId);
        String qrBase64 = gerarQrCodeBase64(fakeBrCode);
        OffsetDateTime expira = OffsetDateTime.now().plusMinutes(30);

        log.warn("[MOCK] Cobrança PIX simulada — id={}, valor={}, externalId={}", mockId, valor, externalId);

        return new PixCharge(mockId, fakeBrCode, qrBase64, expira);
    }

    private String gerarQrCodeBase64(String conteudo) {
        try {
            var matrix = new QRCodeWriter().encode(conteudo, BarcodeFormat.QR_CODE, QR_SIZE, QR_SIZE);
            var imagem = new BufferedImage(QR_SIZE, QR_SIZE, BufferedImage.TYPE_INT_RGB);
            for (int x = 0; x < QR_SIZE; x++) {
                for (int y = 0; y < QR_SIZE; y++) {
                    imagem.setRGB(x, y, matrix.get(x, y) ? 0x000000 : 0xFFFFFF);
                }
            }
            var saida = new ByteArrayOutputStream();
            ImageIO.write(imagem, "png", saida);
            return Base64.getEncoder().encodeToString(saida.toByteArray());
        } catch (WriterException | IOException e) {
            throw new IllegalStateException("Falha ao gerar QR code mock", e);
        }
    }

    private String gerarFakeBrCode(String externalId) {
        // Formato visual semelhante ao EMV PIX, claramente marcado como mock
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 32);
        return "00020126" +
               "52mock-rapidex-dev" +
               "0014br.gov.bcb.pix" +
               "0136" + uuid +
               "0214mock-" + externalId.substring(0, Math.min(8, externalId.length())) +
               "5204000053039865802BR" +
               "5913Rapidex Mock" +
               "6008BRASILIA" +
               "62150511mock-rapidex" +
               "6304MOCK";
    }
}
