#pragma once

#include <brazier/DB>

using namespace brazier;

class createTableTags : public BaseMigration<createTableTags> {
public:
	static std::vector<std::string> up() {
		SQLSchemaBuilder builder("tags");
		std::vector<std::string> queries;

		queries.push_back(builder
			.AddColumn("id SERIAL PRIMARY KEY"))
			.AddColumn("description VARCHAR(255) NOT NULL")
			.AddColumn("name VARCHAR(255) NOT NULL")
			.CreateTable());

			return queries;
	}

	static std::string down() {
		SQLSchemaBuilder builder("tags");
		return builder.DropTable();
	}

};