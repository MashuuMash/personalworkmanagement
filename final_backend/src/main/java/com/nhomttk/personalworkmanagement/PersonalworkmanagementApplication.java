package com.nhomttk.personalworkmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class PersonalworkmanagementApplication {

	public static void main(String[] args) {
		SpringApplication.run(PersonalworkmanagementApplication.class, args);
	}

}
