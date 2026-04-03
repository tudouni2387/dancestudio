package com.cypherboard.dancestudio.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI danceStudioOpenAPI() {
        return new OpenAPI()
                .components(new Components())
                .info(new Info()
                        .title("舞室管理系统 API")
                        .description("Cypher Board 舞室管理系统后端接口文档")
                        .version("v1.0.0"));
    }
}

