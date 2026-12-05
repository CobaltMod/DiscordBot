import { PermissionsBitField, SlashCommandBuilder, } from "discord.js";
export class Command {
    name;
    description;
    permissions;
    constructor(options) {
        this.name = options.name;
        this.description = options.description;
        this.permissions = options.permissions ?? [];
    }
    build() {
        const builder = new SlashCommandBuilder().setName(this.name).setDescription(this.description);
        if (this.permissions.length) {
            builder.setDefaultMemberPermissions(new PermissionsBitField(this.permissions).bitfield);
        }
        this.addOptions(builder);
        return builder;
    }
    addOptions(_builder) { }
}
//# sourceMappingURL=command.js.map