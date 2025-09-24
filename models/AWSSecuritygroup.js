const mongoose = require("mongoose");

const awsSecurityGroupSchema = new mongoose.Schema(
	{
		tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant", required: true },
		securityGroupId: { type: String, required: true, unique: true },
		groupName: { type: String, required: true },
		description: { type: String },
		vpcId: { type: String },
        SecurityGroupArn: {type: String },
		rules: [
			{
				type: { type: String, enum: ["ingress", "egress"], default: "ingress" },
				protocol: { type: String },
				fromPort: { type: Number },
				toPort: { type: Number },
				cidr: { type: String },
                SecurityGroupRuleArn: {type: String },
			}
		],
	},
	{ timestamps: true }
);

module.exports = mongoose.model("AWSSecurityGroup", awsSecurityGroupSchema);
